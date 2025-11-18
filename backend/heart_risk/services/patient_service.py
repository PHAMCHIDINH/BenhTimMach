"""Service đọc dữ liệu bệnh nhân mẫu để demo frontend."""
from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Optional

from ..config import PATIENTS_DATA_PATH


@dataclass
class PatientService:
    data_path: Path = PATIENTS_DATA_PATH
    _cache: Optional[List[Dict]] = None

    @classmethod
    def create(cls) -> "PatientService":
        return cls()

    def _load(self) -> List[Dict]:
        if self._cache is None:
            with self.data_path.open("r", encoding="utf-8") as fp:
                self._cache = json.load(fp)
        return self._cache

    def list_patients(self) -> List[Dict]:
        return self._load()

    def get_patient(self, patient_id: str) -> Optional[Dict]:
        for patient in self._load():
            if patient["id"] == patient_id:
                return patient
        return None
