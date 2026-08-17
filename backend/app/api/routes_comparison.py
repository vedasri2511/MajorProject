import asyncio
import datetime
from fastapi import APIRouter
from app.models.pydantic_models import (
    ModelCompareRequest,
    ModelCompareResponse,
    ModelCompareResult
)
from app.services.llm_service import execute_ai_pipeline

router = APIRouter(prefix="/api/model-comparison", tags=["Model Comparison Sandbox"])

def calculate_text_similarity(text1: str, text2: str) -> float:
    """Computes token Jaccard similarity between two model responses."""
    words1 = set(text1.lower().split())
    words2 = set(text2.lower().split())
    if not words1 or not words2:
        return 1.0
    intersection = words1.intersection(words2)
    union = words1.union(words2)
    return round(len(intersection) / len(union), 3)

@router.post("", response_model=ModelCompareResponse)
async def compare_models_on_prompt(req: ModelCompareRequest):
    """
    Executes a user prompt across multiple LLMs concurrently and computes
    latency, token throughput, API cost, and semantic response similarity.
    """
    models = req.models or ["llama-3-8b", "gpt-4o", "mistral-7b"]

    async def run_single(m: str):
        try:
            res = await execute_ai_pipeline(
                prompt=req.prompt,
                model=m,
                user_id="model-comparator",
                temperature=req.temperature or 0.7
            )
            return m, res, "SUCCESS"
        except Exception as e:
            return m, {"response_text": f"Error: {e}", "latency_ms": 0, "tokens_in": 0, "tokens_out": 0, "cost": 0}, "ERROR"

    tasks = [run_single(m) for m in models]
    raw_results = await asyncio.gather(*tasks)

    # Compute similarity against first model result as baseline
    baseline_text = raw_results[0][1].get("response_text", "")

    comparison_results = []
    for m, res, status in raw_results:
        resp_text = res.get("response_text", "")
        sim_score = calculate_text_similarity(baseline_text, resp_text) if baseline_text else 1.0
        comparison_results.append(
            ModelCompareResult(
                model=m,
                response=resp_text or "",
                latency_ms=res.get("latency_ms", 0.0),
                tokens_in=res.get("tokens_in", 0),
                tokens_out=res.get("tokens_out", 0),
                cost_usd=res.get("cost", 0.0),
                similarity_score=sim_score,
                status=status
            )
        )

    return ModelCompareResponse(
        prompt=req.prompt,
        timestamp=datetime.datetime.utcnow(),
        results=comparison_results
    )
