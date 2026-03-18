"""
MediDose API — FastAPI Backend
Medication Dosing Calculator for Medical Professionals
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
import json
import math

app = FastAPI(
    title="MediDose API",
    description="AI-powered medication dosing calculator for medical professionals",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Load Medicine Database ────────────────────────────────────────────────────
with open("medicines.json") as f:
    MEDICINES = json.load(f)

MEDICINE_MAP = {m["id"]: m for m in MEDICINES}


# ─── Pydantic Models ───────────────────────────────────────────────────────────
class DoseRequest(BaseModel):
    medicine_id: str
    weight_kg: float = Field(..., gt=0, le=500, description="Patient weight in kg")
    age_months: int = Field(..., ge=0, le=1440, description="Patient age in months")
    route: Optional[str] = None
    indication: Optional[str] = None

class DoseResult(BaseModel):
    medicine_name: str
    category: str
    route: str
    weight_kg: float
    age_months: int
    age_label: str
    is_pediatric: bool

    calculated_dose_mg: float
    final_dose_mg: float
    dose_per_kg: float

    max_single_dose_mg: float
    max_daily_dose_mg: float
    frequency_hours: float
    doses_per_day: int
    total_daily_dose_mg: float

    was_capped: bool
    cap_reason: Optional[str]

    safety_level: str        # "safe" | "caution" | "warning"
    safety_message: str
    notes: str
    contraindications: List[str]
    interactions: List[str]

class InteractionRequest(BaseModel):
    medicine_ids: List[str]

class SearchResult(BaseModel):
    id: str
    name: str
    category: str
    aliases: List[str]


# ─── Helper Functions ──────────────────────────────────────────────────────────
def age_label(age_months: int) -> str:
    if age_months < 1:
        return f"{age_months * 30:.0f} days old (neonate)"
    elif age_months < 24:
        return f"{age_months} months old (infant)"
    elif age_months < 144:
        return f"{age_months // 12} years old (child)"
    elif age_months < 216:
        return f"{age_months // 12} years old (adolescent)"
    else:
        return f"{age_months // 12} years old (adult)"

def is_pediatric(age_months: int) -> bool:
    return age_months < 216  # < 18 years


def safety_level(med: dict, weight: float, age_months: int, final_dose: float) -> tuple[str, str]:
    """Determine safety level and message."""
    warnings = []

    # Age check
    min_age = med.get("pediatric_min_age_months", 0)
    if age_months < min_age:
        return "warning", f"⚠️ Not recommended under {min_age} months of age ({min_age // 12} years)."

    # Dose vs max
    ratio = final_dose / med["max_single_dose_mg"]
    if ratio >= 0.95:
        warnings.append("Dose at maximum limit")

    # Contraindication check (weight/age-based flags)
    if age_months < 3 and med["id"] == "ibuprofen":
        return "warning", "⚠️ Ibuprofen is contraindicated under 3 months of age."

    if med["id"] in ["metformin"] and age_months < 120:
        return "warning", "⚠️ Metformin not recommended under 10 years of age."

    # Emergency medicine flag
    if med["category"] == "Emergency / Vasopressor":
        return "caution", "🚨 Emergency medication — administer under direct supervision with cardiac monitoring."

    # Opioid flag
    if "Opioid" in med["category"]:
        return "caution", "⚠️ Opioid analgesic — monitor respiratory rate and SpO2. Have naloxone available."

    if warnings:
        return "caution", f"⚡ {'. '.join(warnings)}. Verify before administering."

    return "safe", "✅ Dose is within safe therapeutic range."


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "MediDose API is running", "medicines_loaded": len(MEDICINES)}


@app.get("/medicines", response_model=List[SearchResult])
def list_medicines(q: Optional[str] = Query(None, description="Search query")):
    """List all medicines or search by name/alias/category."""
    results = []
    for m in MEDICINES:
        if q:
            q_lower = q.lower()
            searchable = m["name"].lower() + " ".join(m.get("aliases", [])).lower() + m["category"].lower()
            if q_lower not in searchable:
                continue
        results.append(SearchResult(
            id=m["id"],
            name=m["name"],
            category=m["category"],
            aliases=m.get("aliases", [])
        ))
    return results


@app.post("/calculate-dose", response_model=DoseResult)
def calculate_dose(req: DoseRequest):
    """
    Calculate safe medication dose based on patient weight and age.
    Applies pediatric caps, max dose limits, and safety checks.
    """
    med = MEDICINE_MAP.get(req.medicine_id)
    if not med:
        raise HTTPException(status_code=404, detail=f"Medicine '{req.medicine_id}' not found")

    weight = req.weight_kg
    age_months = req.age_months

    # Raw calculated dose
    raw_dose = med["dose_per_kg"] * weight

    # Apply max single dose cap
    was_capped = False
    cap_reason = None
    final_dose = raw_dose

    if raw_dose > med["max_single_dose_mg"]:
        final_dose = med["max_single_dose_mg"]
        was_capped = True
        cap_reason = f"Capped at maximum single dose of {med['max_single_dose_mg']} mg"

    # Round sensibly
    final_dose = round(final_dose, 2)
    raw_dose = round(raw_dose, 2)

    # Frequency
    freq_hours = med["frequency_hours"]
    doses_per_day = math.floor(24 / freq_hours) if freq_hours > 0 else 1
    total_daily = round(final_dose * doses_per_day, 2)

    # Cap total daily dose
    if total_daily > med["max_daily_dose_mg"]:
        total_daily = med["max_daily_dose_mg"]

    # Safety evaluation
    s_level, s_message = safety_level(med, weight, age_months, final_dose)

    return DoseResult(
        medicine_name=med["name"],
        category=med["category"],
        route=req.route or med["route"],
        weight_kg=weight,
        age_months=age_months,
        age_label=age_label(age_months),
        is_pediatric=is_pediatric(age_months),

        calculated_dose_mg=raw_dose,
        final_dose_mg=final_dose,
        dose_per_kg=med["dose_per_kg"],

        max_single_dose_mg=med["max_single_dose_mg"],
        max_daily_dose_mg=med["max_daily_dose_mg"],
        frequency_hours=freq_hours,
        doses_per_day=doses_per_day,
        total_daily_dose_mg=total_daily,

        was_capped=was_capped,
        cap_reason=cap_reason,

        safety_level=s_level,
        safety_message=s_message,
        notes=med["notes"],
        contraindications=med.get("contraindications", []),
        interactions=med.get("interactions", [])
    )


@app.post("/check-interactions")
def check_interactions(req: InteractionRequest):
    """Check for known drug interactions between multiple medicines."""
    if len(req.medicine_ids) < 2:
        raise HTTPException(status_code=400, detail="At least 2 medicines required for interaction check")

    medicines = []
    for mid in req.medicine_ids:
        m = MEDICINE_MAP.get(mid)
        if not m:
            raise HTTPException(status_code=404, detail=f"Medicine '{mid}' not found")
        medicines.append(m)

    interactions_found = []
    for i, m1 in enumerate(medicines):
        for m2 in medicines[i+1:]:
            # Check if any alias/name of m2 is in m1's interaction list
            m2_names = [m2["name"].lower()] + [a.lower() for a in m2.get("aliases", [])]
            m2_category = m2["category"].lower()

            for interaction in m1.get("interactions", []):
                int_lower = interaction.lower()
                if any(int_lower in name for name in m2_names) or int_lower in m2_category:
                    interactions_found.append({
                        "drug_a": m1["name"],
                        "drug_b": m2["name"],
                        "interaction": interaction,
                        "severity": "moderate"
                    })

    return {
        "medicines_checked": [m["name"] for m in medicines],
        "interactions_found": interactions_found,
        "interaction_count": len(interactions_found),
        "message": f"Found {len(interactions_found)} potential interaction(s)" if interactions_found else "No known interactions found between selected medicines"
    }


@app.get("/medicine/{medicine_id}")
def get_medicine(medicine_id: str):
    """Get full details of a specific medicine."""
    med = MEDICINE_MAP.get(medicine_id)
    if not med:
        raise HTTPException(status_code=404, detail=f"Medicine '{medicine_id}' not found")
    return med


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)