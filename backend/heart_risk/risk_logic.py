"""Logic phân tầng rủi ro và gợi ý bài tập."""
from __future__ import annotations

from .config import DEFAULT_RECOMMENDATION, EXERCISE_PLAN


def categorize(probability: float, low_threshold: float, high_threshold: float) -> str:
    if probability < low_threshold:
        return "thấp"
    if probability < high_threshold:
        return "trung_bình"
    return "cao"


def recommendation_for(risk_level: str) -> str:
    return EXERCISE_PLAN.get(risk_level, DEFAULT_RECOMMENDATION)
