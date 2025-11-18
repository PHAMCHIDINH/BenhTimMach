"""Định nghĩa các route Flask cho API dự đoán."""
from __future__ import annotations

from flask import Blueprint, jsonify, request

from ..services.prediction_service import PredictionService
from .validators import parse_payload, parse_thresholds

prediction_bp = Blueprint("prediction", __name__)
service = PredictionService.create()


@prediction_bp.route("/health", methods=["GET"])
def health_check():
    return jsonify({"status": "ok"})


@prediction_bp.route("/predict", methods=["POST"])
def predict():
    try:
        body = request.get_json(force=True, silent=False)
    except Exception:
        return jsonify({"error": "Không đọc được JSON đầu vào."}), 400
    body = body or {}
    try:
        payload = parse_payload(body)
        low, high = parse_thresholds(body)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    result = service.predict(payload, low, high)
    return jsonify(result)
