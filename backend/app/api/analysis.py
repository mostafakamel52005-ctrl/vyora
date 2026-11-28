from fastapi import APIRouter, Depends

from app.schemas.analysis import AnalysisRequest
from app.security.ratelimit import rate_limit
from app.services import calc

router = APIRouter(prefix="/v1", tags=["analysis"])


@router.post("/analysis")
def analysis(req: AnalysisRequest, _user: str = Depends(rate_limit)):
    return calc.analyze(
        sex=req.sex, age=req.age, height_cm=req.height_cm, weight_kg=req.weight_kg,
        activity_factor=req.activity_factor, goal_kind=req.goal_kind, rate=req.rate,
        body_fat=req.body_fat, use_katch=req.use_katch,
        flags={"pregnant": req.pregnant, "ed_concern": req.ed_concern, "medical": req.medical},
        protein_per_kg=req.protein_per_kg, fat_percent=req.fat_percent, water_override=req.water_override_ml,
    )
