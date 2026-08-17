import logging
from typing import Dict, Any, List
from app.config import settings
from app.observability.prometheus_metrics import AI_HEALTH_SCORE

logger = logging.getLogger("ai_obs.analytics.health")

def calculate_ai_health_score(
    p95_latency_ms: float,
    error_rate: float, # 0.0 to 1.0
    avg_quality_score: float, # 0.0 to 1.0 (1.0 = perfect relevance/no hallucination)
    cpu_ratio: float = 0.30,
    gpu_ratio: float = 0.35
) -> Dict[str, Any]:
    """
    Computes a multi-dimensional composite AI Health Score (0 - 100%).
    Formula weights:
      - Latency SLA compliance (35%)
      - Error / Timeout rate (35%)
      - Model Quality / Evaluation score (20%)
      - Infrastructure Health (10%)
    """
    sla_ms = settings.LATENCY_SLA_MS

    # 1. Latency Score (0 - 100)
    if p95_latency_ms <= 0:
        latency_score = 100.0
    elif p95_latency_ms <= sla_ms:
        # Score linearly from 100 down to 80 at SLA limit
        latency_score = 100.0 - 20.0 * (p95_latency_ms / sla_ms)
    else:
        # Penalize latency exceeding SLA
        overage = p95_latency_ms - sla_ms
        latency_score = max(0.0, 80.0 - (overage / sla_ms) * 50.0)

    # 2. Error Rate Score (0 - 100)
    # 0% error = 100, 5% error = 50, 10%+ error = 0
    error_score = max(0.0, 100.0 - (error_rate * 1000.0))

    # 3. Quality & Hallucination Score (0 - 100)
    quality_score = max(0.0, min(100.0, avg_quality_score * 100.0))

    # 4. Infrastructure Saturation Score (0 - 100)
    # High CPU (>90%) or GPU (>95%) reduces score
    infra_saturation = max(cpu_ratio, gpu_ratio)
    if infra_saturation < 0.70:
        infra_score = 100.0
    elif infra_saturation < 0.90:
        infra_score = 80.0
    else:
        infra_score = max(0.0, 100.0 - (infra_saturation * 100.0))

    # Composite weighted score
    w_lat = settings.HEALTH_SCORE_WEIGHT_LATENCY
    w_err = settings.HEALTH_SCORE_WEIGHT_ERROR
    w_qua = settings.HEALTH_SCORE_WEIGHT_QUALITY
    w_inf = settings.HEALTH_SCORE_WEIGHT_INFRA

    composite_score = round(
        (latency_score * w_lat) +
        (error_score * w_err) +
        (quality_score * w_qua) +
        (infra_score * w_inf),
        1
    )
    composite_score = max(0.0, min(100.0, composite_score))

    # Determine Grade
    if composite_score >= 93.0:
        grade = "A+"
    elif composite_score >= 85.0:
        grade = "A"
    elif composite_score >= 70.0:
        grade = "B"
    elif composite_score >= 50.0:
        grade = "C"
    else:
        grade = "F"

    # Update Prometheus gauge
    AI_HEALTH_SCORE.set(composite_score)

    return {
        "score": composite_score,
        "grade": grade,
        "breakdown": {
            "latency_score": round(latency_score, 1),
            "error_score": round(error_score, 1),
            "quality_score": round(quality_score, 1),
            "infra_score": round(infra_score, 1),
        }
    }
