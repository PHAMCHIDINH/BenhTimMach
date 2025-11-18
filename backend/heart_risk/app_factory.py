"""Khởi tạo ứng dụng Flask và đăng ký blueprint."""
from flask import Flask
from flask_cors import CORS

from .controllers.patient_controller import patient_bp
from .controllers.prediction_controller import prediction_bp


def create_app() -> Flask:
    app = Flask(__name__)
    CORS(app, resources={r"/*": {"origins": "*"}})
    app.register_blueprint(prediction_bp)
    app.register_blueprint(patient_bp)
    return app
