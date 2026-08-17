from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.models.schema import TraceSpan, RequestLog
from app.models.pydantic_models import TraceSpanResponse, RequestLogResponse

router = APIRouter(prefix="/api/traces", tags=["Distributed Tracing"])

@router.get("/{trace_id}")
async def get_trace_details(trace_id: str, db: AsyncSession = Depends(get_db)):
    """Retrieves full trace details, request payload, and span tree for a given trace_id."""
    # Find request log
    req_res = await db.execute(
        select(RequestLog).where((RequestLog.trace_id == trace_id) | (RequestLog.request_id == trace_id))
    )
    request_log = req_res.scalars().first()

    # Find associated spans
    spans_res = await db.execute(
        select(TraceSpan).where(
            (TraceSpan.trace_id == trace_id) | (TraceSpan.request_id == (request_log.request_id if request_log else trace_id))
        ).order_by(TraceSpan.start_time.asc())
    )
    spans = spans_res.scalars().all()

    if not request_log and not spans:
        raise HTTPException(status_code=404, detail=f"Trace with ID {trace_id} not found")

    return {
        "trace_id": trace_id,
        "request": request_log,
        "spans": spans,
        "total_spans": len(spans),
        "total_duration_ms": sum(s.duration_ms for s in spans) if spans else (request_log.latency_ms if request_log else 0)
    }

@router.get("", response_model=List[TraceSpanResponse])
async def list_recent_spans(
    db: AsyncSession = Depends(get_db),
    service_name: Optional[str] = Query(None),
    status_code: Optional[str] = Query(None),
    limit: int = Query(100, ge=1, le=500)
):
    """List recent spans across all services."""
    query = select(TraceSpan).order_by(desc(TraceSpan.start_time))
    if service_name:
        query = query.where(TraceSpan.service_name == service_name)
    if status_code:
        query = query.where(TraceSpan.status_code == status_code)
    query = query.limit(limit)
    result = await db.execute(query)
    return result.scalars().all()
