import os
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

    APP_ENV: str = "development"
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000
    SECRET_KEY: str = "ai_observability_secret_key"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,*"

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./ai_obs.db"

    # Redis
    REDIS_URL: Optional[str] = None

    # Kafka
    KAFKA_BOOTSTRAP_SERVERS: Optional[str] = None
    KAFKA_SECURITY_PROTOCOL: str = "PLAINTEXT"
    KAFKA_SASL_MECHANISM: Optional[str] = None
    KAFKA_SASL_USERNAME: Optional[str] = None
    KAFKA_SASL_PASSWORD: Optional[str] = None
    KAFKA_TOPIC_REQUESTS: str = "requests.events"
    KAFKA_TOPIC_TRACES: str = "trace.spans"
    KAFKA_TOPIC_METRICS: str = "metric.event"

    # OpenTelemetry & Jaeger
    OTEL_SERVICE_NAME: str = "ai-observability-backend"
    OTEL_EXPORTER_OTLP_ENDPOINT: str = "http://localhost:4317"
    JAEGER_HOST: str = "localhost"
    JAEGER_PORT: int = 6831

    # AI / LLM Providers
    OPENAI_API_KEY: Optional[str] = None
    GROQ_API_KEY: Optional[str] = None
    GEMINI_API_KEY: Optional[str] = None
    OLLAMA_BASE_URL: str = "http://localhost:11434"

    # Health Score & SLA
    LATENCY_SLA_MS: float = 1500.0
    HEALTH_SCORE_WEIGHT_LATENCY: float = 0.35
    HEALTH_SCORE_WEIGHT_ERROR: float = 0.35
    HEALTH_SCORE_WEIGHT_QUALITY: float = 0.20
    HEALTH_SCORE_WEIGHT_INFRA: float = 0.10

    @property
    def cors_origin_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

settings = Settings()
