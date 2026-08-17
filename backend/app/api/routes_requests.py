from typing import Optional, List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.models.schema import RequestLog
from app.models.pydantic_models import AIRequestCreate, RequestLogResponse
from app.services.llm_service import execute_ai_pipeline

router = APIRouter(prefix="/api", tags=["AI Requests & Prompts"])

@router.post("/request", response_model=RequestLogResponse)
async def submit_ai_request(req: AIRequestCreate):
    """
    Submits a new AI request. Executes full pipeline:
    Guardrail -> Embedding -> Vector DB -> LLM -> Tool -> Quality Eval.
    All spans and metrics are published to Kafka and Prometheus.
    """
    result = await execute_ai_pipeline(
        prompt=req.prompt,
        model=req.model,
        user_id=req.user_id or "demo-user",
        simulate_delay_ms=req.simulate_delay_ms or 0.0,
        inject_error=req.inject_error or False,
        temperature=req.temperature or 0.7,
        max_tokens=req.max_tokens or 512,
        metadata=req.metadata
    )
    return result

@router.get("/prompts", response_model=List[RequestLogResponse])
async def list_prompts_and_responses(
    db: AsyncSession = Depends(get_db),
    model: Optional[str] = Query(None, description="Filter by model"),
    status: Optional[str] = Query(None, description="Filter by status (SUCCESS, ERROR)"),
    user_id: Optional[str] = Query(None, description="Filter by user"),
    search: Optional[str] = Query(None, description="Search keyword in prompt or response"),
    min_latency: Optional[float] = Query(None, description="Minimum latency in ms"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0)
):
    """Query stored prompts and responses with rich filtering and pagination."""
    query = select(RequestLog).order_by(desc(RequestLog.timestamp))

    if model:
        query = query.where(RequestLog.model == model)
    if status:
        query = query.where(RequestLog.status == status)
    if user_id:
        query = query.where(RequestLog.user_id == user_id)
    if min_latency is not None:
        query = query.where(RequestLog.latency_ms >= min_latency)
    if search:
        query = query.where(
            RequestLog.prompt_text.ilike(f"%{search}%") | RequestLog.response_text.ilike(f"%{search}%")
        )

    query = query.offset(offset).limit(limit)
    result = await db.execute(query)
    logs = result.scalars().all()
    return logs
