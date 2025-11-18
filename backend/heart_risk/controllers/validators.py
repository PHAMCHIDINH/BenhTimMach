"""Helper để kiểm tra dữ liệu JSON."""
from __future__ import annotations

from typing import Any, Dict, Iterable

from ..config import RISK_THRESHOLDS

REQUIRED_FLOATS = ["age", "height", "weight", "ap_hi", "ap_lo"]
REQUIRED_ENUMS = {
    "cholesterol": {1, 2, 3},
    "gluc": {1, 2, 3},
    "gender": {"male", "female"},
}
REQUIRED_BOOLS = ["smoke", "alco", "active"]


def _parse_bool(value: Any, field: str) -> bool:
    if isinstance(value, bool):
        return value
    if isinstance(value, (int, float)) and value in (0, 1):
        return bool(value)
    if isinstance(value, str):
        lowered = value.strip().lower()
        if lowered in {"true", "t", "1", "yes", "y"}:
            return True
        if lowered in {"false", "f", "0", "no", "n"}:
            return False
    raise ValueError(f"Trường {field} cần giá trị boolean.")


def _parse_enum(value: Any, allowed: Iterable, field: str):
    sample = next(iter(allowed))
    if isinstance(sample, int):
        try:
            value = int(value)
        except (TypeError, ValueError):
            raise ValueError(f"Trường {field} phải là số nguyên thuộc {sorted(allowed)}.")
    else:
        value = str(value).lower()
    if value not in allowed:
        raise ValueError(f"Giá trị {field} phải thuộc {sorted(allowed)}.")
    return value


def parse_payload(data: Dict[str, Any]) -> Dict[str, Any]:
    payload: Dict[str, Any] = {}
    for field in REQUIRED_FLOATS:
        if field not in data:
            raise ValueError(f"Thiếu trường {field}.")
        try:
            payload[field] = float(data[field])
        except (TypeError, ValueError):
            raise ValueError(f"Trường {field} phải là số.")
    for field, allowed in REQUIRED_ENUMS.items():
        if field not in data:
            raise ValueError(f"Thiếu trường {field}.")
        payload[field] = _parse_enum(data[field], allowed, field)
    for field in REQUIRED_BOOLS:
        if field not in data:
            raise ValueError(f"Thiếu trường {field}.")
        payload[field] = _parse_bool(data[field], field)
    return {
        "age_days": payload["age"] * 365.25,
        "height_cm": payload["height"],
        "weight_kg": payload["weight"],
        "ap_hi": payload["ap_hi"],
        "ap_lo": payload["ap_lo"],
        "cholesterol": payload["cholesterol"],
        "gluc": payload["gluc"],
        "gender": payload["gender"],
        "smoke": payload["smoke"],
        "alco": payload["alco"],
        "active": payload["active"],
    }


def parse_thresholds(data: Dict[str, Any]):
    low = data.get("low_threshold", RISK_THRESHOLDS[0])
    high = data.get("high_threshold", RISK_THRESHOLDS[1])
    try:
        low = float(low)
        high = float(high)
    except (TypeError, ValueError):
        raise ValueError("low_threshold và high_threshold phải là số.")
    if not 0 < low < high < 1:
        raise ValueError("Cần 0 < low_threshold < high_threshold < 1.")
    return low, high
