import datetime
import uuid
from sqlalchemy import (
    Column,
    String,
    Integer,
    Float,
    Boolean,
    DateTime,
    Text,
    JSON,
    ForeignKey,
    Index
)
from sqlalchemy.orm import relationship
from app.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    user_id = Column(String(64), primary_key=True, default=generate_uuid)
    name = Column(String(128), nullable=False)
    email = Column(String(128), unique=True, index=True, nullable=False)
    role = Column(String(64), default="developer")
    api_key = Column(String(128), unique=True, index=True, default=generate_uuid)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    requests = relationship("RequestLog", back_populates="user", cascade="all, delete-orphan")

class RequestLog(Base):
    __tablename__ = "requests"

    request_id = Column(String(64), primary_key=True, default=generate_uuid)
    trace_id = Column(String(64), index=True, default=generate_uuid)
    user_id = Column(String(64), ForeignKey("users.user_id", ondelete="SET NULL"), nullable=True, index=True)
    model = Column(String(128), index=True, nullable=False)
    prompt_text = Column(Text, nullable=False)
    response_text = Column(Text, nullable=True)
    tokens_in = Column(Integer, default=0)
    tokens_out = Column(Integer, default=0)
    cost = Column(Float, default=0.0)
    latency_ms = Column(Float, default=0.0)
    status = Column(String(32), default="SUCCESS", index=True) # SUCCESS, ERROR, TIMEOUT
    error_message = Column(Text, nullable=True)
    evaluation_score = Column(Float, default=1.0) # Quality / Hallucination confidence (0.0 to 1.0)
    meta_attributes = Column(JSON, default=dict)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)

    user = relationship("User", back_populates="requests")
    spans = relationship("TraceSpan", back_populates="request", cascade="all, delete-orphan")

class TraceSpan(Base):
    __tablename__ = "traces"

    span_id = Column(String(64), primary_key=True, default=generate_uuid)
    trace_id = Column(String(64), index=True, nullable=False)
    request_id = Column(String(64), ForeignKey("requests.request_id", ondelete="CASCADE"), nullable=True, index=True)
    parent_span_id = Column(String(64), nullable=True)
    service_name = Column(String(128), default="ai-pipeline", index=True)
    operation = Column(String(128), nullable=False, index=True) # e.g., 'guardrail', 'embedding', 'retriever', 'llm_call', 'tool_eval'
    start_time = Column(DateTime, default=datetime.datetime.utcnow)
    duration_ms = Column(Float, default=0.0)
    status_code = Column(String(32), default="OK") # OK, ERROR
    attributes = Column(JSON, default=dict) # e.g. token counts, model params, query embeddings

    request = relationship("RequestLog", back_populates="spans")

class MetricRecord(Base):
    __tablename__ = "metrics"

    metric_id = Column(String(64), primary_key=True, default=generate_uuid)
    name = Column(String(128), index=True, nullable=False)
    value = Column(Float, nullable=False)
    labels = Column(JSON, default=dict)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)

class AlertRule(Base):
    __tablename__ = "alerts"

    alert_id = Column(String(64), primary_key=True, default=generate_uuid)
    name = Column(String(128), nullable=False)
    metric_name = Column(String(128), nullable=False) # e.g. 'latency_p95', 'error_rate', 'gpu_utilization'
    operator = Column(String(8), default=">") # >, <, >=, <=, ==
    threshold = Column(Float, nullable=False)
    duration_sec = Column(Integer, default=60)
    severity = Column(String(32), default="WARNING") # CRITICAL, WARNING, INFO
    active = Column(Boolean, default=True)
    is_triggered = Column(Boolean, default=False)
    last_triggered = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class ModelRegistry(Base):
    __tablename__ = "models"

    model_id = Column(String(64), primary_key=True, default=generate_uuid)
    name = Column(String(128), unique=True, index=True, nullable=False)
    provider = Column(String(64), default="local") # openai, groq, anthropic, ollama, custom
    version = Column(String(64), default="latest")
    type = Column(String(32), default="remote") # remote, local
    cost_per_1k_input = Column(Float, default=0.0015) # USD
    cost_per_1k_output = Column(Float, default=0.0020) # USD
    description = Column(String(256), default="")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class IncidentReport(Base):
    __tablename__ = "incident_reports"

    report_id = Column(String(64), primary_key=True, default=generate_uuid)
    title = Column(String(256), nullable=False)
    severity = Column(String(32), default="WARNING")
    root_cause_summary = Column(Text, nullable=False)
    affected_service = Column(String(128), default="ai-pipeline")
    recommended_action = Column(Text, nullable=False)
    metrics_snapshot = Column(JSON, default=dict)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
