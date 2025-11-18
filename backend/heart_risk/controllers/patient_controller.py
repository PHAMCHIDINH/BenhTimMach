"""Blueprint cung cấp dữ liệu bệnh nhân mẫu."""
from __future__ import annotations

from flask import Blueprint, jsonify

from ..services.patient_service import PatientService

patient_bp = Blueprint("patients", __name__)
patient_service = PatientService.create()


@patient_bp.route("/patients", methods=["GET"])
def list_patients():
    return jsonify({"patients": patient_service.list_patients()})


@patient_bp.route("/patients/<patient_id>", methods=["GET"])
def get_patient(patient_id: str):
    patient = patient_service.get_patient(patient_id)
    if not patient:
        return jsonify({"error": "Không tìm thấy bệnh nhân."}), 404
    return jsonify(patient)
