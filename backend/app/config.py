from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    DATABASE_URL: str = "sqlite+aiosqlite:///./cheapest_finder.db"
    REDIS_URL: str = "redis://localhost:6379/0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://localhost:3000"
    SCRAPER_AMAZON_ENABLED: bool = True
    SCRAPER_FLIPKART_ENABLED: bool = True
    SCRAPE_CACHE_TTL_SECONDS: int = 1800
    SEARCH_CACHE_TTL_SECONDS: int = 3600
    SCRAPER_TIMEOUT_SECONDS: int = 30
    SCRAPER_RATE_LIMIT_SECONDS: float = 2.0

    @property
    def allowed_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]


settings = Settings()
