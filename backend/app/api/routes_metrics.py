import datetime
from typing import Optional
from fastapi import APIRouter, Depends, Response, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.models.schema import RequestLog
from app.models.pydantic_models import AggregatedMetricsResponse
from app.observability.prometheus_metrics import get_prometheus_metrics_bytes, update_system_metrics

router = APIRouter(tags=["Metrics"])

@router.get("/metrics")
async def prometheus_metrics_endpoint():
    """Exposes Prometheus scrape endpoint."""
    metrics_data = get_prometheus_metrics_bytes()
    return Response(content=metrics_data, media_type="text/plain; version=0.0.4; charset=utf-8")

@router.get("/api/metrics", response_model=AggregatedMetricsResponse)
async def get_aggregated_dashboard_metrics(
    db: AsyncSession = Depends(get_db),
    hours: int = Query(24, ge=1, le=168)
):
    """Returns comprehensive aggregated AI metrics for the React frontend dashboard."""
    since_time = datetime.datetime.utcnow() - datetime.timedelta(hours=hours)

    result = await db.execute(
        select(RequestLog).where(RequestLog.timestamp >= since_time).order_by(RequestLog.timestamp.asc())
    )
    logs = result.scalars().all()

    total_requests = len(logs)
    if total_requests == 0:
        sys_metrics = update_system_metrics()
        return AggregatedMetricsResponse(
            total_requests=0,
            success_rate=100.0,
            error_rate=0.0,
            avg_latency_ms=0.0,
            p50_latency_ms=0.0,
            p90_latency_ms=0.0,
            p95_latency_ms=0.0,
            p99_latency_ms=0.0,
            total_tokens=0,
            total_tokens_in=0,
            total_tokens_out=0,
            total_cost_usd=0.0,
            avg_quality_score=1.0,
            models_breakdown=[],
            timeline=[],
            system_infra=sys_metrics
        )

    successful = [l for l in logs if l.status == "SUCCESS"]
    errors = [l for l in logs if l.status == "ERROR"]
    latencies = sorted([l.latency_ms for l in logs if l.latency_ms > 0])

    p50 = latencies[int(len(latencies) * 0.50)] if latencies else 0.0
    p90 = latencies[int(len(latencies) * 0.90)] if latencies else 0.0
    p95 = latencies[int(len(latencies) * 0.95)] if latencies else 0.0
    p99 = latencies[int(len(latencies) * 0.99)] if latencies else 0.0
    avg_lat = sum(latencies) / len(latencies) if latencies else 0.0

    tokens_in = sum(l.tokens_in for l in logs)
    tokens_out = sum(l.tokens_out for l in logs)
    total_cost = sum(l.cost for l in logs)
    qualities = [l.evaluation_score for l in logs if l.evaluation_score is not None]
    avg_quality = sum(qualities) / len(qualities) if qualities else 0.95

    # Models breakdown
    models_dict = {}
    for l in logs:
        m = l.model
        if m not in models_dict:
            models_dict[m] = {"model": m, "requests": 0, "tokens": 0, "cost": 0.0, "latencies": []}
        models_dict[m]["requests"] += 1
        models_dict[m]["tokens"] += (l.tokens_in + l.tokens_out)
        models_dict[m]["cost"] += l.cost
        if l.latency_ms > 0:
            models_dict[m]["latencies"].append(l.latency_ms)

    models_breakdown = []
    for m, data in models_dict.items():
        avg_m_lat = sum(data["latencies"]) / len(data["latencies"]) if data["latencies"] else 0.0
        models_breakdown.append({
            "model": m,
            "requests": data["requests"],
            "tokens": data["tokens"],
            "cost": round(data["cost"], 5),
            "avg_latency_ms": round(avg_m_lat, 1)
        })

    # Timeline buckets (15-min intervals)
    timeline = []
    # Group logs into up to 20 chronological points
    bucket_size = max(1, total_requests // 15)
    for i in range(0, total_requests, bucket_size):
        chunk = logs[i:i + bucket_size]
        chunk_lats = [c.latency_ms for c in chunk if c.latency_ms > 0]
        avg_chunk_lat = sum(chunk_lats) / len(chunk_lats) if chunk_lats else 0.0
        timeline.append({
            "time": chunk[-1].timestamp.strftime("%H:%M:%S"),
            "requests": len(chunk),
            "latency_ms": round(avg_chunk_lat, 1),
            "tokens": sum(c.tokens_in + c.tokens_out for c in chunk),
            "cost": round(sum(c.cost for c in chunk), 5),
            "errors": sum(1 for c in chunk if c.status == "ERROR")
        })

    sys_metrics = update_system_metrics()

    return AggregatedMetricsResponse(
        total_requests=total_requests,
        success_rate=round((len(successful) / total_requests) * 100.0, 2),
        error_rate=round((len(errors) / total_requests) * 100.0, 2),
        avg_latency_ms=round(avg_lat, 1),
        p50_latency_ms=round(p50, 1),
        p90_latency_ms=round(p90, 1),
        p95_latency_ms=round(p95, 1),
        p99_latency_ms=round(p99, 1),
        total_tokens=tokens_in + tokens_out,
        total_tokens_in=tokens_in,
        total_tokens_out=tokens_out,
        total_cost_usd=round(total_cost, 5),
        avg_quality_score=round(avg_quality, 3),
        models_breakdown=models_breakdown,
        timeline=timeline,
        system_infra=sys_metrics
    )
