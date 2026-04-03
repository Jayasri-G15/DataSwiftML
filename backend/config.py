from pydantic_settings import BaseSettings
from typing import List, Optional
from pathlib import Path

BASE_DIR = Path(__file__).parent.parent


class Settings(BaseSettings):
    APP_NAME: str = "DataSwiftML"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    HOST: str = "0.0.0.0"
    PORT: int = 8000
    WORKERS: int = 1

    FRONTEND_URL: str = "http://localhost:3000"
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
    ]
    ALLOWED_ORIGIN_REGEX: Optional[str] = r"https://.*\.vercel\.app"

    UPLOAD_DIR: str = str(BASE_DIR / "uploads")
    MODELS_DIR: str = str(BASE_DIR / "models")
    REPORTS_DIR: str = str(BASE_DIR / "reports")

    MAX_FILE_SIZE: int = 1000 * 1024 * 1024
    ALLOWED_EXTENSIONS: List[str] = [".csv", ".xlsx", ".xls", ".json", ".parquet"]

    AI_PROVIDER: str = "copilot"

    COPILOT_API_KEY: Optional[str] = None
    COPILOT_BASE_URL: str = "https://models.inference.ai.azure.com"
    COPILOT_MODEL: str = "gpt-4o-mini"

    OPENAI_API_KEY: Optional[str] = None
    OPENAI_BASE_URL: Optional[str] = None
    OPENAI_MODEL: str = "gpt-4o-mini"

    REDIS_URL: str = "redis://localhost:6379/0"
    SECRET_KEY: str = "dataswiftml-change-this-in-production"

    FEEDBACK_TO_EMAIL: str = "jayasrijs1501@gmail.com"
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USERNAME: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    SMTP_FROM_EMAIL: Optional[str] = None
    SMTP_USE_TLS: bool = True

    MAX_ROWS_FOR_PROFILING: int = 100_000
    MAX_ROWS_FOR_ML: int = 500_000

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
