from typing import Optional
from pydantic import BaseModel
from fastapi import APIRouter
from app.services.simulator_service import (
    start_simulator,
    stop_simulator,
    get_simulator_status
)

router = APIRouter(prefix="/api/simulator", tags=["Workload Simulator"])

class SimulatorConfig(BaseModel):
    mode: str = "NORMAL" # NORMAL, LATENCY_SPIKE, ERROR_BURST, TOKEN_SURGE
    interval: Optional[float] = 2.0

@router.post("/start")
async def start_workload_simulation(config: SimulatorConfig):
    """Starts simulated background AI workload traffic."""
    return start_simulator(mode=config.mode, interval=config.interval or 2.0)

@router.post("/stop")
async def stop_workload_simulation():
    """Stops simulated background AI workload traffic."""
    return stop_simulator()

@router.get("/status")
async def get_workload_status():
    """Returns current status of the AI traffic simulator."""
    return get_simulator_status()
