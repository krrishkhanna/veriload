from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def _to_bool(value: str | None, default: bool) -> bool:
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


@dataclass(frozen=True)
class Settings:
    app_name: str = os.getenv("VERILOAD_APP_NAME", "VeriLoad API")
    environment: str = os.getenv("VERILOAD_ENV", "development")
    cors_origins_raw: str = os.getenv("VERILOAD_CORS_ORIGINS", "http://localhost:5173")
    demo_fallback_enabled: bool = _to_bool(os.getenv("VERILOAD_DEMO_FALLBACK_ENABLED"), True)
    confidence_threshold: float = float(os.getenv("VERILOAD_CONFIDENCE_THRESHOLD", "0.35"))
    yolo_model_path: str = os.getenv("VERILOAD_YOLO_MODEL_PATH", "./models/carton_yolov8.pt")

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins_raw.split(",") if origin.strip()]


settings = Settings()
