#!/usr/bin/env bash
# Shell script to start backend and frontend for Linux/macOS/WSL

echo "=========================================================="
echo " Starting AI Infrastructure Observability Platform Locally"
echo "=========================================================="

# 1. Seed initial data
echo "[1/3] Seeding initial database telemetry..."
python scripts/seed_data.py

# 2. Start Backend
echo "[2/3] Starting FastAPI Backend on :8000..."
cd backend && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
cd ..

# 3. Start Frontend
echo "[3/3] Starting React Frontend on :5173..."
cd frontend && npm run dev &
FRONTEND_PID=$!
cd ..

echo "Services active: http://localhost:5173 (Frontend), http://localhost:8000/docs (API)"

trap "kill $BACKEND_PID $FRONTEND_PID" EXIT
wait
