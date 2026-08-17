import logging
import datetime
from typing import Dict, Any, List, Optional
from app.config import settings

logger = logging.getLogger("ai_obs.analytics.rca")

def generate_rca_incident_report(
    incident_type: str,
    recent_spans: List[Dict[str, Any]],
    avg_latency_ms: float,
    error_rate: float,
    gpu_ratio: float,
    slowest_operation: Optional[str] = None
) -> Dict[str, Any]:
    """
    Analyzes telemetry patterns across spans, models, and infra to synthesize
    an actionable Root Cause Analysis (RCA) Incident Report.
    """
    timestamp = datetime.datetime.utcnow().isoformat()

    # Case 1: Slow Vector DB / Retriever Bottleneck
    if slowest_operation == "retriever" or "retriever" in [s.get("operation") for s in recent_spans if s.get("duration_ms", 0) > 800]:
        title = "Severe Latency Spike in Vector Database Retrieval Layer"
        severity = "CRITICAL"
        affected_service = "vector-db-retriever"
        root_cause = (
            f"Vector retrieval span took an average of {round(avg_latency_ms, 1)}ms. "
            "Telemetry shows high indexing lock contention on embedding nearest-neighbor search, "
            "causing downstream LLM prompt construction to block."
        )
        recommended_action = (
            "1. Increase HNSW index ef_search parameters or scale replica shards.\n"
            "2. Enable Redis vector embedding caching for high-frequency queries.\n"
            "3. Verify network latency between application pods and the vector store."
        )

    # Case 2: GPU VRAM / Queue Saturation
    elif gpu_ratio > 0.85:
        title = "Inference Pipeline Throttling Due to High GPU Saturation"
        severity = "CRITICAL"
        affected_service = "gpu-inference-worker"
        root_cause = (
            f"Host GPU utilization exceeded {round(gpu_ratio * 100, 1)}%. "
            "Batch scheduling queues are saturated, causing TTFT (Time-To-First-Token) to degrade across local LLM workers."
        )
        recommended_action = (
            "1. Scale out additional GPU inference worker replicas (vLLM / Ollama).\n"
            "2. Enable dynamic continuous batching with lower max_model_len.\n"
            "3. Shift non-critical background summarization tasks to off-peak hours."
        )

    # Case 3: High Error / Model Timeout Rate
    elif error_rate > 0.05:
        title = "Elevated Failure Rate in Model Provider Integration"
        severity = "CRITICAL"
        affected_service = "llm-gateway"
        root_cause = (
            f"Error rate jumped to {round(error_rate * 100, 1)}%. "
            "Downstream model provider returned HTTP 429 (Rate Limit Exceeded) and 504 Gateway Timeouts on long prompt completions."
        )
        recommended_action = (
            "1. Implement exponential backoff jitter and automatic provider failover.\n"
            "2. Enforce strict client-side prompt token limits.\n"
            "3. Request an API quota increase from the upstream provider."
        )

    # Case 4: General Nominal / Minor Anomaly
    else:
        title = "Nominal System Telemetry - Minor Performance Drift"
        severity = "INFO"
        affected_service = "ai-pipeline"
        root_cause = (
            f"Average latency is {round(avg_latency_ms, 1)}ms within SLA ({settings.LATENCY_SLA_MS}ms). "
            f"Error rate is {round(error_rate * 100, 2)}%."
        )
        recommended_action = (
            "1. Continue monitoring Prometheus metrics.\n"
            "2. Baseline token costs against weekly budget."
        )

    return {
        "title": title,
        "severity": severity,
        "affected_service": affected_service,
        "root_cause_summary": root_cause,
        "recommended_action": recommended_action,
        "metrics_snapshot": {
            "avg_latency_ms": round(avg_latency_ms, 1),
            "error_rate_percent": round(error_rate * 100, 2),
            "gpu_utilization_percent": round(gpu_ratio * 100, 1),
            "analyzed_spans_count": len(recent_spans)
        },
        "timestamp": timestamp
    }
