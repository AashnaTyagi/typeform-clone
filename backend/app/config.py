from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    app_name: str = "TypeForm"
    app_env: str = "development"
    database_url: str = "sqlite:///./typeform.db"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    jwt_secret: str = "dev-local-jwt-secret-change-in-prod"
    jwt_expire_minutes: int = 10080
    upload_dir: str = "./uploads"
    seed_on_start: bool = True
    # Max public write requests (start/save/submit/upload/view) per client per minute; 0 disables.
    public_rate_limit_per_minute: int = 120
    # Set true only behind a proxy that appends the client IP to X-Forwarded-For (e.g. Render).
    trust_proxy_headers: bool = False

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        """Parse comma-separated CORS origins into a clean list."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    """Return cached settings instance."""
    return Settings()
