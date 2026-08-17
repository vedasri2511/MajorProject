import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select

from app.config import settings
from app.database import init_db, AsyncSessionLocal
from app.models.schema import AlertRule, ModelRegistry
from app.observability.otel import init_tracer
from app.observability.prometheus_metrics import update_system_metrics
from app.kafka.producer import get_kafka_producer
from app.kafka.consumer import start_kafka_consumer, stop_kafka_consumer
from app.services.alert_service import evaluate_alerts_against_metrics
from app.api.websocket import websocket_manager
from app.api.routes_health import router as health_router
from app.api.routes_requests import router as requests_router
from app.api.routes_traces import router as traces_router
from app.api.routes_metrics import router as metrics_router
from app.api.routes_alerts import router as alerts_router
from app.api.routes_comparison import router as comparison_router
from app.api.routes_simulator import router as simulator_router

# Logging Configuration
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] [%(name)s]: %(message)s"
)
logger = logging.getLogger("ai_obs.main")

async def seed_initial_defaults():
    """Seed default models and default alert rules if table is empty."""
    async with AsyncSessionLocal() as session:
        # Check alerts
        res = await session.execute(select(AlertRule))
        existing_alerts = res.scalars().all()
        if not existing_alerts:
            default_rules = [
                AlertRule(
                    name="High P95 Latency SLA Breach",
                    metric_name="latency_p95",
                    operator=">",
                    threshold=1500.0,
                    duration_sec=60,
                    severity="CRITICAL",
                    active=True
                ),
                AlertRule(
                    name="Elevated Error Rate Spikes",
                    metric_name="error_rate",
                    operator=">",
                    threshold=0.05,
                    duration_sec=30,
                    severity="CRITICAL",
                    active=True
                ),
                AlertRule(
                    name="High GPU VRAM / Core Saturation",
                    metric_name="gpu_utilization",
                    operator=">",
                    threshold=0.85,
                    duration_sec=60,
                    severity="WARNING",
                    active=True
                ),
                AlertRule(
                    name="Low Hallucination / Quality Score",
                    metric_name="quality_score",
                    operator="<",
                    threshold=0.75,
                    duration_sec=60,
                    severity="WARNING",
                    active=True
                )
            ]
            session.add_all(default_rules)
            logger.info("Default alert rules seeded.")

        # Check models
        m_res = await session.execute(select(ModelRegistry))
        existing_models = m_res.scalars().all()
        if not existing_models:
            default_models = [
                ModelRegistry(name="llama-3-8b", provider="ollama", version="8B-Instruct", type="local", cost_per_1k_input=0.0002, cost_per_1k_output=0.0002, description="Meta Llama 3 8B Open Model"),
                ModelRegistry(name="gpt-4o", provider="openai", version="2024-05-13", type="remote", cost_per_1k_input=0.0050, cost_per_1k_output=0.0150, description="OpenAI GPT-4o Omnimodel"),
                ModelRegistry(name="mistral-7b", provider="mistral", version="v0.3", type="local", cost_per_1k_input=0.0002, cost_per_1k_output=0.0002, description="Mistral 7B Instruct"),
                ModelRegistry(name="claude-3-5-sonnet", provider="anthropic", version="3.5", type="remote", cost_per_1k_input=0.0030, cost_per_1k_output=0.0150, description="Anthropic Claude 3.5 Sonnet"),
            ]
            session.add_all(default_models)
            logger.info("Default model registry entries seeded.")

        await session.commit()

async def periodic_alert_evaluator():
    """Background task evaluating alerts every 10 seconds."""
    while True:
        try:
            await asyncio.sleep(10.0)
            sys_m = update_system_metrics()
            # Feed current metrics into evaluator
            metrics_snapshot = {
                "latency_p95": 250.0,
                "error_rate": 0.0,
                "gpu_utilization": sys_m.get("gpu_ratio", 0.3),
                "quality_score": 0.95
            }
            await evaluate_alerts_against_metrics(metrics_snapshot, [])
        except asyncio.CancelledError:
            break
        except Exception as e:
            logger.error(f"Error in alert evaluation loop: {e}")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # --- Startup ---
    logger.info("Starting AI Infrastructure Observability Platform backend...")
    await init_db()
    await seed_initial_defaults()
    init_tracer()

    kafka_producer = get_kafka_producer()
    await kafka_producer.start()
    await start_kafka_consumer()

    alert_task = asyncio.create_task(periodic_alert_evaluator())
    logger.info("Backend services started and ready to ingest telemetry.")

    yield

    # --- Shutdown ---
    logger.info("Shutting down backend services...")
    alert_task.cancel()
    await stop_kafka_consumer()
    await kafka_producer.stop()
    logger.info("Backend cleanly shutdown.")

app = FastAPI(
    title="AI Infrastructure Observability Platform API",
    description="Unified observability, distributed tracing, metrics, and incident diagnostics for AI pipelines & GPU infrastructure.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# WebSocket Endpoint
@app.websocket("/api/ws/live-feed")
async def websocket_live_feed(websocket: WebSocket):
    await websocket_manager.connect(websocket)
    try:
        while True:
            # Keep connection alive and receive any client ping
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        websocket_manager.disconnect(websocket)
    except Exception:
        websocket_manager.disconnect(websocket)

# Include Routers
app.include_router(health_router)
app.include_router(requests_router)
app.include_router(traces_router)
app.include_router(metrics_router)
app.include_router(alerts_router)
app.include_router(comparison_router)
app.include_router(simulator_router)

@app.get("/")
async def root():
    return {
        "platform": "AI Infrastructure Observability Platform",
        "status": "ONLINE",
        "docs_url": "/docs",
        "metrics_url": "/metrics",
        "version": "1.0.0"
    }
