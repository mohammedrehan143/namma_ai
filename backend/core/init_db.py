from sqlalchemy import text
from backend.core.database import engine, Base, SessionLocal, db_url
from backend.models.entities import Department, ComplaintCategory, SLARule, User
from backend.core.logging import logger

def init_database():
    """Initializes tables and pre-populates master data."""
    logger.info("Initializing database tables...")
    if not db_url.startswith("sqlite"):
        with engine.begin() as conn:
            conn.execute(text("CREATE SCHEMA IF NOT EXISTS namma_ai"))
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        logger.info("Ensuring default departments, SLA rules, and categories...")
        default_departments = [
            Department(id="POLICE", name="Police & Law Enforcement", description="Crime, theft, assault, harassment, traffic accidents, law & order emergencies", default_sla_hours=2),
            Department(id="AMBULANCE", name="Ambulance & Medical Emergency", description="Medical emergencies, injuries, heart attacks, unconsciousness, trauma dispatch", default_sla_hours=1),
            Department(id="FIRE", name="Fire & Rescue Services", description="Fire outbreaks, gas leaks, explosions, building collapse, rescue operations", default_sla_hours=1),
            Department(id="ROADS", name="Road Maintenance & Infrastructure", description="Potholes, asphalt damage, road cave-ins, footpaths", default_sla_hours=24),
            Department(id="SANITATION", name="Solid Waste Management", description="Garbage dumps, debris, uncollected waste", default_sla_hours=12),
            Department(id="DRAINAGE", name="Stormwater & Drain Department", description="Blocked drains, open manholes, stormwater flooding", default_sla_hours=12),
            Department(id="WATER", name="Water Supply & Pipeline Maintenance", description="Pipe bursts, contaminated water, leakage", default_sla_hours=18),
            Department(id="ELECTRICAL", name="Street Lighting & Power Grid", description="Broken streetlights, hanging wires, electrical hazards", default_sla_hours=24),
            Department(id="PUBLIC_WORKS", name="Public Works & Parks", description="Fallen trees, broken fences, public property damage", default_sla_hours=48),
        ]
        existing_dept_ids = {d.id for d in db.query(Department.id).all()}
        new_depts = [d for d in default_departments if d.id not in existing_dept_ids]
        if new_depts:
            db.add_all(new_depts)
            db.commit()

            sla_rules = []
            for dept in new_depts:
                is_emergency = dept.id in ("POLICE", "AMBULANCE", "FIRE")
                sla_rules.extend([
                    SLARule(department_id=dept.id, priority="CRITICAL", max_resolution_hours=1 if is_emergency else 4, warning_threshold_hours=1 if is_emergency else 2),
                    SLARule(department_id=dept.id, priority="HIGH", max_resolution_hours=2 if is_emergency else 24, warning_threshold_hours=1 if is_emergency else 18),
                    SLARule(department_id=dept.id, priority="MEDIUM", max_resolution_hours=6 if is_emergency else 48, warning_threshold_hours=4 if is_emergency else 36),
                    SLARule(department_id=dept.id, priority="LOW", max_resolution_hours=12 if is_emergency else 72, warning_threshold_hours=8 if is_emergency else 60),
                ])
            db.add_all(sla_rules)
            db.commit()

        default_categories = [
            ComplaintCategory(id="POLICE_EMERGENCY", name="Police & Law Enforcement", description="Crime, theft, assault, harassment, suspicious activity, accidents", department_id="POLICE", default_priority="CRITICAL"),
            ComplaintCategory(id="MEDICAL_EMERGENCY", name="Medical & Ambulance Emergency", description="Injuries, cardiac arrest, unconsciousness, urgent medical aid", department_id="AMBULANCE", default_priority="CRITICAL"),
            ComplaintCategory(id="FIRE_RESCUE", name="Fire & Rescue Emergency", description="Fire outbreaks, gas leaks, explosions, trapped persons", department_id="FIRE", default_priority="CRITICAL"),
            ComplaintCategory(id="ROAD_DAMAGE", name="Road Damage & Potholes", description="Potholes, cracked asphalt, road cave-ins", department_id="ROADS", default_priority="HIGH"),
            ComplaintCategory(id="GARBAGE", name="Garbage & Waste Accumulation", description="Overflowing bins, illegal garbage dumping", department_id="SANITATION", default_priority="MEDIUM"),
            ComplaintCategory(id="DRAINAGE", name="Stormwater Drainage & Manholes", description="Blocked storm drains, open hazardous manholes", department_id="DRAINAGE", default_priority="HIGH"),
            ComplaintCategory(id="SEWAGE", name="Sewage Leakage & Overflow", description="Sewage line leaks, foul odor, wastewater puddles", department_id="DRAINAGE", default_priority="HIGH"),
            ComplaintCategory(id="WATER_LEAK", name="Water Pipeline Leakage", description="Fresh water pipeline bursts, supply disruptions", department_id="WATER", default_priority="MEDIUM"),
            ComplaintCategory(id="STREETLIGHT", name="Street Lighting", description="Broken streetlights, unlit stretches, wire issues", department_id="ELECTRICAL", default_priority="LOW"),
            ComplaintCategory(id="PUBLIC_INFRA", name="Public Infrastructure & Trees", description="Fallen tree branches, damaged footpaths", department_id="PUBLIC_WORKS", default_priority="LOW"),
            ComplaintCategory(id="OTHER", name="General Civic Issues", description="Other municipal and civic grievances", department_id="PUBLIC_WORKS", default_priority="LOW"),
        ]
        existing_cat_ids = {c.id for c in db.query(ComplaintCategory.id).all()}
        new_cats = [c for c in default_categories if c.id not in existing_cat_ids]
        if new_cats:
            db.add_all(new_cats)
            db.commit()

        # Seed default test officers, supervisor, and admin if missing
        default_users = [
            User(id="usr-officer-police", name="Inspector Arjun Nair", phone="+919876543220", email="arjun.police@namma.gov.in", role="OFFICER", department_id="POLICE"),
            User(id="usr-officer-ambulance", name="Dr. Priya Menon", phone="+919876543221", email="priya.ems@namma.gov.in", role="OFFICER", department_id="AMBULANCE"),
            User(id="usr-officer-fire", name="Chief Officer Karthik", phone="+919876543222", email="karthik.fire@namma.gov.in", role="OFFICER", department_id="FIRE"),
            User(id="usr-officer-roads", name="Officer Vikram Sharma", phone="+919876543210", email="vikram.roads@namma.gov.in", role="OFFICER", department_id="ROADS"),
            User(id="usr-supervisor", name="Supervisor Ananya Rao", phone="+919876543211", email="ananya.sup@namma.gov.in", role="SUPERVISOR", department_id="ROADS"),
            User(id="usr-admin", name="Admin Control", phone="+919876543212", email="admin@namma.gov.in", role="ADMIN"),
        ]
        existing_phones = {u.phone for u in db.query(User.phone).all()}
        new_users = [u for u in default_users if u.phone not in existing_phones]
        if new_users:
            db.add_all(new_users)
            db.commit()
            logger.info("Default staff seeded successfully.")

    except Exception as e:
        logger.error(f"Error seeding database: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    init_database()
