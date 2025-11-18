"""Service trung gian giữa mô hình và controller."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Dict

import pandas as pd

from ..model_utils import load_model
from ..risk_logic import categorize, recommendation_for


@dataclass
class PredictionService:
    model: object

    @classmethod
    def create(cls) -> "PredictionService":
        return cls(model=load_model())

    def _to_frame(self, payload: Dict[str, float]) -> pd.DataFrame:
        return pd.DataFrame(
            [
                {
                    "age": payload["age_days"],
                    "height": payload["height_cm"],
                    "weight": payload["weight_kg"],
                    "ap_hi": payload["ap_hi"],
                    "ap_lo": payload["ap_lo"],
                    "cholesterol": payload["cholesterol"],
                    "gluc": payload["gluc"],
                    "gender_bin": 1 if payload["gender"] == "male" else 0,
                    "smoke": int(bool(payload["smoke"])),
                    "alco": int(bool(payload["alco"])),
                    "active": int(bool(payload["active"])),
                }
            ]
        )

    def predict(self, payload: Dict[str, float], low: float, high: float) -> Dict[str, float]:
        features = self._to_frame(payload)
        probability = float(self.model.predict_proba(features)[0, 1])
        risk_level = categorize(probability, low, high)
        recommendation = recommendation_for(risk_level)
        return {
            "probability": probability,
            "risk_level": risk_level,
            "recommendation": recommendation,
        }
