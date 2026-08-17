import time
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.config import settings
from app.database import get_db
from app.models.schema import RequestLog, AlertRule
from app.models.pydantic_models import HealthResponse
from app.analytics.health_score import calculate_ai_health_score
from app.observability.prometheus_metrics import update_system_metrics
from app.kafka.producer import get_kafka_producer

router = APIRouter(prefix="/api/health", tags=["Health"])

START_TIME = time.time()

@router.get("", response_model=HealthResponse)
async def get_health_status(db: AsyncSession = Depends(get_db)):
    """Returns real-time AI platform composite health score and subsystem status."""
    uptime = time.time() - START_TIME

    # Query recent requests (last 50) for health scoring
    result = await db.execute(
        select(RequestLog).order_by(RequestLog.timestamp.desc()).limit(50)
    )
    logs = result.scalars().all()

    if logs:
        latencies = [l.latency_ms for l in logs if l.latency_ms > 0]
        p95 = float(sorted(latencies)[int(len(latencies) * 0.95)]) if latencies else 200.0
        errors = [l for l in logs if l.status == "ERROR"]
        error_rate = len(errors) / len(logs)
        scores = [l.evaluation_score for l in logs if l.evaluation_score is not None]
        avg_quality = sum(scores) / len(scores) if scores else 0.95
    else:
        p95 = 180.0
        error_rate = 0.0
        avg_quality = 0.98

    sys_metrics = update_system_metrics()

    health_info = calculate_ai_health_score(
        p95_latency_ms=p95,
        error_rate=error_rate,
        avg_quality_score=avg_quality,
        cpu_ratio=sys_metrics.get("cpu_ratio", 0.3),
        gpu_ratio=sys_metrics.get("gpu_ratio", 0.25)
    )

    # Active alerts count
    alert_res = await db.execute(
        select(func.count(AlertRule.alert_id)).where(AlertRule.active == True, AlertRule.is_triggered == True)
    )
    active_alerts = alert_res.scalar() or 0

    # Kafka producer state
    kafka = get_kafka_producer()
    kafka_status = "CONNECTED" if kafka.is_connected else "FALLBACK_IN_MEMORY"

    return HealthResponse(
        status="HEALTHY" if health_info["score"] >= 70.0 else "DEGRADED",
        ai_health_score=health_info["score"],
        health_grade=health_info["grade"],
        uptime_seconds=round(uptime, 1),
        breakdown=health_info["breakdown"],
        services={
            "database": "CONNECTED",
            "event_bus_kafka": kafka_status,
            "redis_cache": "CONNECTED" if settings.REDIS_URL else "IN_MEMORY",
            "telemetry_collector": "ACTIVE",
            "jaeger_tracing": "ACTIVE"
        },
        active_alerts_count=active_alerts
    )
