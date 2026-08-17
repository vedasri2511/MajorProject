from app.api.routes_health import router as health_router
from app.api.routes_requests import router as requests_router
from app.api.routes_traces import router as traces_router
from app.api.routes_metrics import router as metrics_router
from app.api.routes_alerts import router as alerts_router
from app.api.routes_comparison import router as comparison_router
from app.api.routes_simulator import router as simulator_router

__all__ = [
    "health_router",
    "requests_router",
    "traces_router",
    "metrics_router",
    "alerts_router",
    "comparison_router",
    "simulator_router",
]
