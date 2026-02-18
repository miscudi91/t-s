from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    project_name: str = "CyberNexus"
    api_prefix: str = "/api"
    postgres_dsn: str = "postgresql+asyncpg://cybernexus:cybernexus@localhost:5432/cybernexus"
    redis_url: str = "redis://localhost:6379/0"
    jwt_secret: str = "change-me"
    jwt_algo: str = "HS256"
    jwt_exp_minutes: int = 60 * 24 * 7

    class Config:
        env_file = ".env"


settings = Settings()
