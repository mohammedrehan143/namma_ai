from datetime import datetime, timezone
from typing import Optional, Dict
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.core.database import get_db
from backend.models.entities import Complaint, IncidentCluster
from backend.schemas.dashboard import DashboardStats

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard & Analytics"])

@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(
    department_id: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    now = datetime.now(timezone.utc)

    base = db.query(Complaint)
    if department_id:
        base = base.filter(Complaint.department_id == department_id)

    total = base.count()
    open_count = base.filter(
        Complaint.status.in_(["REPORTED", "AI_PROCESSING", "ASSIGNED", "RESOLUTION_SUBMITTED", "CITIZEN_VERIFICATION"])
    ).count()
    in_progress = base.filter(Complaint.status == "IN_PROGRESS").count()
    resolved = base.filter(Complaint.status == "RESOLVED").count()
    reopened = base.filter(Complaint.status.in_(["REOPENED", "ESCALATED"])).count()

    critical = base.filter(Complaint.priority == "CRITICAL").count()
    high = base.filter(Complaint.priority == "HIGH").count()
    medium = base.filter(Complaint.priority == "MEDIUM").count()
    low = base.filter(Complaint.priority == "LOW").count()

    sla_breached = base.filter(
        Complaint.status.notin_(["RESOLVED", "CLOSED"]),
        (Complaint.is_sla_breached == True) | (Complaint.sla_deadline < now)
    ).count()

    return DashboardStats(
        total=total,
        open=open_count,
        in_progress=in_progress,
        resolved=resolved,
        reopened=reopened,
        critical=critical,
        high=high,
        medium=medium,
        low=low,
        sla_breached=sla_breached
    )

@router.get("/portal-counts", response_model=Dict[str, Dict[str, int]])
def get_portal_counts(db: Session = Depends(get_db)):
    """Returns total and active complaint counts grouped by department_id."""
    rows = (
        db.query(
            Complaint.department_id,
            func.count(Complaint.id).label("total"),
        )
        .group_by(Complaint.department_id)
        .all()
    )
    active_rows = (
        db.query(
            Complaint.department_id,
            func.count(Complaint.id).label("active"),
        )
        .filter(Complaint.status.notin_(["RESOLVED", "CLOSED"]))
        .group_by(Complaint.department_id)
        .all()
    )
    active_map = {r.department_id: r.active for r in active_rows if r.department_id}
    result: Dict[str, Dict[str, int]] = {}
    for r in rows:
        if r.department_id:
            result[r.department_id] = {
                "total": r.total,
                "active": active_map.get(r.department_id, 0),
            }
    return result
