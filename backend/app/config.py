from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """App configuration loaded from environment variables.

    No credentials are hardcoded — everything comes from the environment
    (see .env.example). DATABASE_URL is the single source of DB connection info.
    """

    DATABASE_URL: str = "postgresql://postgres:postgres@db:5432/inventory"
    # Comma-separated list of allowed CORS origins for the frontend.
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"
    # Optional regex matching allowed origins (e.g. all of a project's Vercel
    # URLs, whose per-deployment subdomains change on every deploy).
    CORS_ORIGIN_REGEX: str = ""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()
