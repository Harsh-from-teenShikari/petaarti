"""
petaarti — Configuration
Environment variables and settings management
"""
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # App
    APP_NAME: str = "petaarti"
    DEBUG: bool = False
    SECRET_KEY: str = "change-me-in-production"
    API_VERSION: str = "v1"

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    # Supabase
    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_SERVICE_KEY: str = ""

    # Petpooja (default — merchants provide their own via BYOK)
    PETPOOJA_BASE_URL: str = "https://api.petpooja.com"

    # AI / LLM
    LLM_PROVIDER: str = "openai"  # openai | anthropic | groq
    LLM_API_KEY: str = ""
    LLM_MODEL: str = "gpt-4o-mini"

    # Weather API (for dynamic context menus)
    WEATHER_API_KEY: str = ""
    WEATHER_API_URL: str = "https://api.openweathermap.org/data/2.5"

    # n8n
    N8N_WEBHOOK_BASE: str = "http://localhost:5678/webhook"

    # JWT
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRY_HOURS: int = 24

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
