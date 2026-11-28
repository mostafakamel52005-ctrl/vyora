import os


class Config:
    """All secrets come from the server environment. None are hardcoded or shipped to the app."""

    supabase_jwt_secret: str = os.environ.get("SUPABASE_JWT_SECRET", "")
    allowed_origins: list[str] = [o for o in os.environ.get("ALLOWED_ORIGINS", "").split(",") if o]
    rate_limit_per_min: int = int(os.environ.get("RATE_LIMIT_PER_MIN", "60"))


config = Config()
