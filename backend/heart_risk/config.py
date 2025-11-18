"""Các hằng số cấu hình dùng chung cho dịch vụ dự đoán."""
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "models" / "svm_model.pkl"
RAW_DATA_PATH = BASE_DIR / "database" / "cardio_train.csv"
PATIENTS_DATA_PATH = BASE_DIR / "database" / "patients.json"

RISK_THRESHOLDS = (0.35, 0.65)
DEFAULT_RECOMMENDATION = "Trao đổi với bác sĩ để có phác đồ tập luyện phù hợp."
EXERCISE_PLAN = {
    "thấp": "Duy trì 150 phút/tuần aerobic nhẹ (đi bộ nhanh, đạp xe chậm) + kiểm tra sức khỏe định kỳ.",
    "trung_bình": "Kết hợp 150-200 phút aerobic vừa, 2 buổi sức mạnh nhẹ và theo dõi huyết áp hằng tuần.",
    "cao": "Tham khảo bác sĩ, bắt đầu với 10-15 phút đi bộ/ngày và tăng dần khi được phép.",
}
