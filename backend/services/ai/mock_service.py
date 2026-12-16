import re
from typing import Optional
from backend.services.ai.base import BaseAIService
from backend.schemas.ai import AIComplaintAnalysis, AIEvidenceAnalysis, AIResolutionVerification
from backend.core.logging import logger

class MockAIService(BaseAIService):
    """Deterministic, high-fidelity AI engine for instant offline execution and demo reliability."""

    def analyze_complaint(self, text: str, location_hint: Optional[str] = None) -> AIComplaintAnalysis:
        logger.info(f"MockAIService analyzing complaint: '{text[:60]}...'")
        text_lower = text.lower()
        loc_hint_lower = (location_hint or "").lower()
        combined = f"{text_lower} {loc_hint_lower}"

        # 1. Keyword-scored Category and Department identification (no manual domain needed)
        domain_rules = [
            (
                "MEDICAL_EMERGENCY",
                "AMBULANCE",
                95,
                "Medical / Ambulance Emergency",
                [
                    "ambulance", "medical emergency", "heart attack", "cardiac", "stroke",
                    "unconscious", "fainted", "bleeding", "injured", "injury", "fracture",
                    "burn", "breathing", "choking", "overdose", "pregnant", "labor",
                    "hospital", "patient", "trauma", "casualty", "first aid", "collapsed",
                    "medical", "sick", "critical condition", "108",
                ],
                3,
            ),
            (
                "FIRE_RESCUE",
                "FIRE",
                95,
                "Fire & Rescue Emergency",
                [
                    "fire", "flames", "smoke", "burning", "explosion", "blast", "gas leak",
                    "cylinder", "short circuit", "building collapse", "trapped", "rescue",
                    "fire brigade", "fire engine", "101",
                ],
                3,
            ),
            (
                "POLICE_EMERGENCY",
                "POLICE",
                92,
                "Police / Law & Order Alert",
                [
                    "police", "crime", "theft", "stolen", "robbery", "burglary", "assault",
                    "attack", "fight", "violence", "harassment", "stalking", "threat",
                    "weapon", "knife", "gun", "murder", "kidnap", "missing person",
                    "hit and run", "rash driving", "drunk driving", "suspicious",
                    "trespassing", "vandalism", "snatching", "fraud", "scam", "sos",
                    "100", "112", "emergency", "help me",
                ],
                2,
            ),
            (
                "ROAD_DAMAGE",
                "ROADS",
                80,
                "Road Pothole Hazard",
                ["pothole", "crater", "asphalt", "tar", "road damage", "speed breaker", "broken road"],
                2,
            ),
            (
                "GARBAGE",
                "SANITATION",
                65,
                "Garbage Accumulation",
                ["garbage", "trash", "waste", "dump", "debris", "litter", "rubbish", "sanitation", "dustbin"],
                2,
            ),
            (
                "DRAINAGE",
                "DRAINAGE",
                85,
                "Drainage Overflow / Open Manhole",
                ["manhole", "drain", "gutter", "waterlogging", "stormwater", "overflow", "flood"],
                2,
            ),
            (
                "SEWAGE",
                "DRAINAGE",
                85,
                "Sewage Contamination",
                ["sewage", "stink", "septic", "foul smell", "black water"],
                2,
            ),
            (
                "WATER_LEAK",
                "WATER",
                70,
                "Potable Pipeline Burst",
                ["water leak", "pipeline", "pipe burst", "drinking water", "valve", "no water", "water supply"],
                2,
            ),
            (
                "STREETLIGHT",
                "ELECTRICAL",
                50,
                "Non-functional Street Lighting",
                ["streetlight", "street light", "dark", "lamp", "pole", "wire", "power cut", "electricity", "transformer"],
                2,
            ),
            (
                "PUBLIC_INFRA",
                "PUBLIC_WORKS",
                45,
                "Public Infrastructure Damage",
                ["tree", "branch", "bench", "park", "footpath", "sidewalk"],
                2,
            ),
        ]

        best_match = None
        best_score = 0
        for cat, dept, b_score, i_name, keywords, weight in domain_rules:
            hits = sum(1 for w in keywords if re.search(r"\b" + re.escape(w) + r"\b", combined))
            if hits > 0:
                score = hits * weight
                if score > best_score:
                    best_score = score
                    best_match = (cat, dept, b_score, i_name)

        if best_match:
            category, department, base_score, issue_name = best_match
        else:
            category = "OTHER"
            department = "PUBLIC_WORKS"
            base_score = 40
            issue_name = "Civic Grievance"

        # 2. Hazard & Severity Engine
        hazard_keywords = [
            "emergency", "sos", "urgent", "critical", "life threatening", "danger",
            "accident", "skid", "fall", "injury", "injured", "bleeding", "fire",
            "school", "hospital", "huge", "severe", "deep", "children",
        ]
        is_hazard = any(hk in combined for hk in hazard_keywords)
        if is_hazard:
            base_score = min(100, base_score + 18)

        if base_score >= 85:
            severity = "CRITICAL"
            priority = "CRITICAL"
        elif base_score >= 70:
            severity = "HIGH"
            priority = "HIGH"
        elif base_score >= 50:
            severity = "MEDIUM"
            priority = "MEDIUM"
        else:
            severity = "LOW"
            priority = "LOW"

        # 3. Location extraction & landmark identification
        extracted_location = location_hint
        landmark = None
        landmark_match = re.search(
            r"(?:near|opposite|beside|next to|at|behind)\s+([A-Za-z0-9\s\-]+?)(?=\s+(?:causing|where|with|and|is|are|due|facing|,|\.|$))",
            text,
            re.IGNORECASE
        )
        if landmark_match:
            landmark = landmark_match.group(1).strip()
            if not extracted_location:
                extracted_location = landmark
        elif location_hint:
            extracted_location = location_hint

        # 4. Missing Information Detection
        missing = []
        if not extracted_location and not landmark:
            missing.append("Specific street address or nearby landmark")
        if len(text.split()) < 4:
            missing.append("Detailed visual description of defect extent")

        # 5. Summary generation
        summary = f"{issue_name} reported"
        if landmark:
            summary += f" near {landmark}"
        elif extracted_location:
            summary += f" at {extracted_location}"

        return AIComplaintAnalysis(
            category=category,
            department=department,
            severity=severity,
            priority=priority,
            priority_score=base_score,
            summary=summary[:180],
            extracted_location=extracted_location,
            landmark=landmark,
            safety_hazard=is_hazard,
            missing_info=missing,
            confidence=0.96,
            ai_provider="mock_engine"
        )

    def analyze_evidence(self, image_path_or_bytes: str, description: str) -> AIEvidenceAnalysis:
        desc_lower = description.lower()
        if "pothole" in desc_lower or "road" in desc_lower:
            issue_type = "POTHOLE"
            visual_desc = "Large crater with exposed aggregates in active carriage lane."
            sev = "HIGH"
        elif "garbage" in desc_lower or "waste" in desc_lower:
            issue_type = "GARBAGE_DUMP"
            visual_desc = "Accumulated solid municipal waste overflowing onto public walkway."
            sev = "MEDIUM"
        elif "drain" in desc_lower or "manhole" in desc_lower:
            issue_type = "DRAINAGE_CLOG"
            visual_desc = "Clogged drain grating with water stagnation hazard."
            sev = "HIGH"
        else:
            issue_type = "OTHER"
            visual_desc = "Physical civic defect matching reported description."
            sev = "MEDIUM"

        return AIEvidenceAnalysis(
            issue_detected=True,
            issue_type=issue_type,
            matches_complaint=True,
            confidence=0.94,
            severity=sev,
            visual_description=visual_desc,
            quality_score=0.92,
            ai_provider="mock_engine"
        )

    def verify_resolution(self, before_image: str, after_image: str, description: str) -> AIResolutionVerification:
        return AIResolutionVerification(
            resolution_likely_complete=True,
            confidence=0.92,
            remaining_issue=None,
            is_same_location=True,
            notes="Surfacing is restored, compacted and uniform with adjacent road plane.",
            audit_flag="PASSED",
            ai_provider="mock_engine"
        )
