#!/usr/bin/env python3
"""Huấn luyện SVM + pipeline chuẩn hóa và lưu ra models/svm_model.pkl."""
from __future__ import annotations

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import MinMaxScaler, OneHotEncoder
from sklearn.svm import SVC

from heart_risk.config import MODEL_PATH, RAW_DATA_PATH


def load_dataset():
    df = pd.read_csv(RAW_DATA_PATH, sep=";")
    df = df[(df["ap_hi"] < 250) & (df["ap_lo"] < 250)]
    df["gender_bin"] = (df["gender"] == 2).astype(int)  # 1 = male, 0 = female
    feature_cols = [
        "age",
        "height",
        "weight",
        "ap_hi",
        "ap_lo",
        "cholesterol",
        "gluc",
        "gender_bin",
        "smoke",
        "alco",
        "active",
    ]
    X = df[feature_cols]
    y = df["cardio"].astype(int)
    return X, y


def build_pipeline():
    continuous = ["age", "height", "weight", "ap_hi", "ap_lo"]
    categorical = ["cholesterol", "gluc"]
    binary = ["gender_bin", "smoke", "alco", "active"]

    preprocessor = ColumnTransformer(
        transformers=[
            ("cont", MinMaxScaler(), continuous),
            ("cat", OneHotEncoder(drop="first", handle_unknown="ignore"), categorical),
            ("bin", "passthrough", binary),
        ]
    )
    pipeline = Pipeline(
        steps=[
            ("preprocess", preprocessor),
            ("classifier", SVC(gamma="scale", probability=True)),
        ]
    )
    return pipeline


def main():
    X, y = load_dataset()
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    pipeline = build_pipeline()
    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    print(classification_report(y_test, y_pred))

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, MODEL_PATH)
    print(f"Lưu pipeline vào {MODEL_PATH}")


if __name__ == "__main__":
    main()
