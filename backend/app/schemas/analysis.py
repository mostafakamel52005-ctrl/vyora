from typing import Literal, Optional

from pydantic import BaseModel, Field, model_validator

GoalKind = Literal["lose_fat", "build_muscle", "maintain", "recomp", "fitness", "strength"]


class AnalysisRequest(BaseModel):
    sex: Literal["male", "female"]
    age: int = Field(ge=13, le=90)
    height_cm: float = Field(ge=120, le=230)
    weight_kg: float = Field(ge=30, le=300)
    activity_factor: float = Field(ge=1.0, le=2.4)
    goal_kind: GoalKind
    rate: Literal["slow", "normal", "fast"] = "normal"
    body_fat: Optional[float] = Field(default=None, ge=3, le=70)
    use_katch: bool = False
    pregnant: bool = False
    ed_concern: bool = False
    medical: bool = False
    protein_per_kg: Optional[float] = Field(default=None, ge=0.8, le=3.0)
    fat_percent: Optional[float] = Field(default=None, ge=0.15, le=0.45)
    water_override_ml: Optional[float] = Field(default=None, ge=500, le=8000)

    @model_validator(mode="after")
    def _katch_needs_bf(self):
        if self.use_katch and not self.body_fat:
            self.use_katch = False
        return self
