"""Tiện ích nạp mô hình đã huấn luyện."""
from __future__ import annotations

import pickle

from joblib import load as joblib_load

from .config import MODEL_PATH


def load_model(model_path=MODEL_PATH):
    if not model_path.exists():
        raise FileNotFoundError(f"Không tìm thấy mô hình {model_path}")
    with model_path.open("rb") as f:
        try:
            return pickle.load(f)
        except Exception:
            f.seek(0)
            return joblib_load(f)
