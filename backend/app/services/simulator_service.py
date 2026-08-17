import asyncio
import random
import logging
from typing import Dict, Any, Optional
from app.services.llm_service import execute_ai_pipeline

logger = logging.getLogger("ai_obs.services.simulator")

SAMPLE_PROMPTS = [
    {"prompt": "Summarize the architectural differences between Transformer and SSM state space models.", "model": "llama-3-8b", "user": "alice_ml"},
    {"prompt": "Extract the key financial risk factors from the Q3 earnings transcript for Alpha Corp.", "model": "gpt-4o", "user": "corp_analyst_2"},
    {"prompt": "Write a high-performance Rust function to calculate rolling window Z-scores.", "model": "claude-3-5-sonnet", "user": "dev_bob"},
    {"prompt": "Explain the semantic conventions for GenAI in OpenTelemetry specification.", "model": "llama-3-8b", "user": "dev_bob"},
    {"prompt": "Generate a synthetic test dataset for evaluating multi-tenant vector database isolation.", "model": "mistral-7b", "user": "qa_lead"},
    {"prompt": "What are the advantages of using Apache Kafka over RabbitMQ for high-throughput telemetry ingestion?", "model": "llama-3-8b", "user": "alice_ml"},
    {"prompt": "Diagnose the memory leak in this PyTorch distributed data parallel training script.", "model": "gpt-4o", "user": "power_user_vip"},
    {"prompt": "Draft a technical RFC for migrating monolithic logging to OpenTelemetry distributed tracing.", "model": "claude-3-5-sonnet", "user": "tech_arch"},
]

_simulator_task: Optional[asyncio.Task] = None
_simulator_active: bool = False
_simulator_mode: str = "NORMAL" # NORMAL, LATENCY_SPIKE, ERROR_BURST, TOKEN_SURGE
_simulator_delay_between_reqs: float = 2.0

async def _simulator_loop():
    global _simulator_active
    logger.info("AI Workload Simulator started.")
    while _simulator_active:
        try:
            sample = random.choice(SAMPLE_PROMPTS)
            prompt = sample["prompt"]
            model = sample["model"]
            user = sample["user"]

            delay_ms = 0.0
            inject_error = False

            if _simulator_mode == "LATENCY_SPIKE":
                # Inject 1.8s - 3.5s delay into vector retriever
                delay_ms = random.uniform(1800.0, 3500.0)
            elif _simulator_mode == "ERROR_BURST":
                # 40% chance of failure
                inject_error = random.random() < 0.40
            elif _simulator_mode == "TOKEN_SURGE":
                prompt = (prompt + " ") * 6 # High token prompt
                user = "power_user_vip"

            await execute_ai_pipeline(
                prompt=prompt,
                model=model,
                user_id=user,
                simulate_delay_ms=delay_ms,
                inject_error=inject_error
            )

            await asyncio.sleep(_simulator_delay_between_reqs + random.uniform(-0.5, 0.5))
        except asyncio.CancelledError:
            break
        except Exception as e:
            logger.error(f"Error in simulator step: {e}")
            await asyncio.sleep(1.0)

def start_simulator(mode: str = "NORMAL", interval: float = 2.0) -> Dict[str, Any]:
    global _simulator_task, _simulator_active, _simulator_mode, _simulator_delay_between_reqs
    _simulator_mode = mode
    _simulator_delay_between_reqs = max(0.5, interval)

    if not _simulator_active:
        _simulator_active = True
        _simulator_task = asyncio.create_task(_simulator_loop())

    return {
        "status": "RUNNING",
        "mode": _simulator_mode,
        "interval_seconds": _simulator_delay_between_reqs
    }

def stop_simulator() -> Dict[str, Any]:
    global _simulator_task, _simulator_active
    _simulator_active = False
    if _simulator_task:
        _simulator_task.cancel()
        _simulator_task = None
    return {"status": "STOPPED"}

def get_simulator_status() -> Dict[str, Any]:
    return {
        "active": _simulator_active,
        "mode": _simulator_mode,
        "interval_seconds": _simulator_delay_between_reqs
    }
