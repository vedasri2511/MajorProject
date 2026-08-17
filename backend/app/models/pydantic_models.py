from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
import datetime

# --- Requests ---
class AIRequestCreate(BaseModel):
    prompt: str = Field(..., description="User prompt or query")
    model: str = Field(default="llama-3-8b", description="Model name to invoke")
    user_id: Optional[str] = Field(default="demo-user", description="User ID or identifier")
    simulate_delay_ms: Optional[float] = Field(default=0.0, description="Inject synthetic latency for testing")
    inject_error: Optional[bool] = Field(default=False, description="Simulate an error or timeout")
    temperature: Optional[float] = Field(default=0.7)
    max_tokens: Optional[int] = Field(default=512)
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict)

class TraceSpanResponse(BaseModel):
    span_id: str
    trace_id: str
    parent_span_id: Optional[str] = None
    service_name: str
    operation: str
    duration_ms: float
    status_code: str
    attributes: Dict[str, Any] = Field(default_factory=dict)
    start_time: Optional[datetime.datetime] = None

class RequestLogResponse(BaseModel):
    request_id: str
    trace_id: str
    user_id: Optional[str] = None
    model: str
    prompt_text: str
    response_text: Optional[str] = None
    tokens_in: int
    tokens_out: int
    cost: float
    latency_ms: float
    status: str
    error_message: Optional[str] = None
    evaluation_score: float
    meta_attributes: Dict[str, Any] = Field(default_factory=dict)
    timestamp: Optional[datetime.datetime] = Field(default_factory=datetime.datetime.utcnow)
    spans: Optional[List[TraceSpanResponse]] = None

    class Config:
        from_attributes = True

# --- Health & System ---
class HealthResponse(BaseModel):
    status: str
    ai_health_score: float
    health_grade: str # A+, A, B, C, F
    uptime_seconds: float
    breakdown: Dict[str, float]
    services: Dict[str, str] # e.g. kafka: CONNECTED, db: CONNECTED, redis: CONNECTED
    active_alerts_count: int

# --- Metrics Aggregation ---
class AggregatedMetricsResponse(BaseModel):
    total_requests: int
    success_rate: float
    error_rate: float
    avg_latency_ms: float
    p50_latency_ms: float
    p90_latency_ms: float
    p95_latency_ms: float
    p99_latency_ms: float
    total_tokens: int
    total_tokens_in: int
    total_tokens_out: int
    total_cost_usd: float
    avg_quality_score: float
    models_breakdown: List[Dict[str, Any]]
    timeline: List[Dict[str, Any]]
    system_infra: Dict[str, Any]

# --- Alerts ---
class AlertRuleCreate(BaseModel):
    name: str
    metric_name: str
    operator: str = ">"
    threshold: float
    duration_sec: int = 60
    severity: str = "WARNING"
    active: bool = True

class AlertRuleResponse(BaseModel):
    alert_id: str
    name: str
    metric_name: str
    operator: str
    threshold: float
    duration_sec: int
    severity: str
    active: bool
    is_triggered: bool
    last_triggered: Optional[datetime.datetime] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True

# --- Model Comparison ---
class ModelCompareRequest(BaseModel):
    prompt: str
    models: List[str] = ["llama-3-8b", "gpt-4o", "mistral-7b"]
    temperature: Optional[float] = 0.7

class ModelCompareResult(BaseModel):
    model: str
    response: str
    latency_ms: float
    tokens_in: int
    tokens_out: int
    cost_usd: float
    similarity_score: float
    status: str

class ModelCompareResponse(BaseModel):
    prompt: str
    timestamp: datetime.datetime
    results: List[ModelCompareResult]

# --- Incident RCA ---
class IncidentReportResponse(BaseModel):
    report_id: str
    title: str
    severity: str
    root_cause_summary: str
    affected_service: str
    recommended_action: str
    metrics_snapshot: Dict[str, Any]
    timestamp: datetime.datetime

    class Config:
        from_attributes = True
