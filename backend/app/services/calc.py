"""VYORA body analytics. Same formulas and limits as src/lib/engine.js (the web app).

Pure functions. No I/O. Tested in app/tests/test_calc.py.
"""
from __future__ import annotations

from dataclasses import dataclass, field

LB_PER_KG = 2.2046226218
CM_PER_IN = 2.54

ACTIVITY_FACTORS = {"sedentary": 1.2, "light": 1.375, "moderate": 1.55, "very": 1.725, "extreme": 1.9}


@dataclass(frozen=True)
class Settings:
    protein_per_kg: dict = field(default_factory=lambda: {
        "lose_fat": 2.0, "build_muscle": 1.8, "maintain": 1.6, "recomp": 2.0, "fitness": 1.4, "strength": 1.8})
    fat_percent: float = 0.27
    min_fat_per_kg: float = 0.6
    max_deficit_pct: float = 0.25
    max_surplus_pct: float = 0.15
    min_kcal: dict = field(default_factory=lambda: {"male": 1500, "female": 1200})
    water_ml_per_kg: float = 35
    rates: dict = field(default_factory=lambda: {"slow": 0.25, "normal": 0.5, "fast": 0.75})


DEFAULTS = Settings()


def kg_to_lb(kg: float) -> float:
    return kg * LB_PER_KG


def lb_to_kg(lb: float) -> float:
    return lb / LB_PER_KG


def ft_in_to_cm(ft: float, inch: float) -> float:
    return (ft * 12 + inch) * CM_PER_IN


def bmi(weight_kg: float, height_cm: float) -> float:
    if weight_kg <= 0 or height_cm <= 0:
        return 0.0
    m = height_cm / 100
    return weight_kg / (m * m)


def bmi_class(value: float) -> str:
    if value <= 0:
        return "unknown"
    if value < 18.5:
        return "under"
    if value < 25:
        return "normal"
    if value < 30:
        return "over"
    return "obese"


def bmr_mifflin(sex: str, weight_kg: float, height_cm: float, age: int) -> float:
    return 10 * weight_kg + 6.25 * height_cm - 5 * age + (-161 if sex == "female" else 5)


def bmr_katch(weight_kg: float, body_fat: float) -> float:
    return 370 + 21.6 * weight_kg * (1 - body_fat / 100)


def eligibility(age: int, goal_kind: str, pregnant=False, ed_concern=False, medical=False) -> dict:
    reasons = []
    if 0 < age < 18:
        reasons.append("minor")
    if pregnant:
        reasons.append("pregnant")
    if ed_concern:
        reasons.append("eating_disorder")
    if medical:
        reasons.append("medical")
    wants_loss = goal_kind in ("lose_fat", "recomp")
    return {"reasons": reasons, "block_loss": bool(reasons) and wants_loss}


def calorie_goal(tdee: float, sex: str, goal_kind: str, rate="normal", age=30, flags=None, s: Settings = DEFAULTS) -> dict:
    flags = flags or {}
    elig = eligibility(age, goal_kind, flags.get("pregnant", False), flags.get("ed_concern", False), flags.get("medical", False))
    notes = []
    delta = 0.0
    per_day = s.rates.get(rate, s.rates["normal"]) * 7700 / 7
    if goal_kind == "lose_fat" and not elig["block_loss"]:
        delta = -min(per_day, tdee * s.max_deficit_pct)
    elif goal_kind == "build_muscle":
        delta = min(per_day * 0.5, tdee * s.max_surplus_pct)
    elif goal_kind == "recomp" and not elig["block_loss"]:
        delta = -min(250, tdee * 0.1)
    elif goal_kind == "strength":
        delta = min(150, tdee * 0.05)
    kcal = tdee + delta
    floor = s.min_kcal["female" if sex == "female" else "male"]
    if kcal < floor and delta < 0:
        kcal = max(kcal, floor)
        notes.append("floor")
    if elig["block_loss"]:
        notes.append("blocked")
    return {"kcal": round(kcal), "delta": round(kcal - tdee), "eligibility": elig, "notes": notes}


def macros(kcal: float, weight_kg: float, goal_kind: str, s: Settings = DEFAULTS,
           protein_per_kg: float | None = None, fat_percent: float | None = None) -> dict:
    p_per_kg = protein_per_kg if protein_per_kg is not None else s.protein_per_kg.get(goal_kind, 1.6)
    fat_pct = fat_percent if fat_percent is not None else s.fat_percent
    protein_g = round(weight_kg * p_per_kg)
    fat_g = max(round(kcal * fat_pct / 9), round(weight_kg * s.min_fat_per_kg))
    carbs_g = round((kcal - protein_g * 4 - fat_g * 9) / 4)
    if carbs_g < 0:
        carbs_g = 0
        protein_g = max(0, round((kcal - fat_g * 9) / 4))
    pk, ck, fk = protein_g * 4, carbs_g * 4, fat_g * 9
    total = (pk + ck + fk) or 1
    out = {}
    for name, g, k in (("protein", protein_g, pk), ("carbs", carbs_g, ck), ("fat", fat_g, fk)):
        out[name] = {"g": g, "kcal": k, "pct": round(k / total * 100)}
    return out


def water_goal_ml(weight_kg: float, s: Settings = DEFAULTS, override: float | None = None) -> int:
    if override and override > 0:
        return round(override)
    return round(weight_kg * s.water_ml_per_kg / 50) * 50


def analyze(sex: str, age: int, height_cm: float, weight_kg: float, activity_factor: float, goal_kind: str,
            rate="normal", body_fat: float | None = None, use_katch=False, flags=None,
            protein_per_kg=None, fat_percent=None, water_override=None, s: Settings = DEFAULTS) -> dict:
    katch = bool(use_katch and body_fat)
    bmr = bmr_katch(weight_kg, body_fat) if katch else bmr_mifflin(sex, weight_kg, height_cm, age)
    tdee = bmr * activity_factor
    goal = calorie_goal(tdee, sex, goal_kind, rate, age, flags, s)
    b = bmi(weight_kg, height_cm)
    return {
        "bmi": round(b, 1), "bmi_class": bmi_class(b),
        "bmr": round(bmr), "bmr_formula": "katch" if katch else "mifflin",
        "activity_factor": activity_factor, "tdee": round(tdee),
        "kcal": goal["kcal"], "delta": goal["delta"], "eligibility": goal["eligibility"], "notes": goal["notes"],
        "macros": macros(goal["kcal"], weight_kg, goal_kind, s, protein_per_kg, fat_percent),
        "water_ml": water_goal_ml(weight_kg, s, water_override),
        "disclaimer": "Estimates from published formulas. Not a medical diagnosis.",
    }
