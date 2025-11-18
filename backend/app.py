"""Điểm khởi chạy Flask app."""
from heart_risk import create_app

app = create_app()

if __name__ == "__main__":
    app.run(debug=True)
