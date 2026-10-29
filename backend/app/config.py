from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    UPLOAD_DIR: Path = Path(__file__).resolve().parents[1] / "uploads"

    JWT_SECRET_KEY: str
    REDIS_URL: str = ''
    CACHE_TTL_SECONDS: int = 30
    ROOT_PATH: str = ''
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()
