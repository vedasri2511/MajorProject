# AI Infrastructure Observability Platform

An open-source, full-stack **AI Infrastructure Observability Platform** that unifies request-level AI inference telemetry (prompts, responses, tokens, cost, multi-step traces, quality & hallucination scores) with infrastructure health metrics (GPU core/VRAM load, CPU, memory, database query times) with real-time dashboards, an automated alert engine, model comparison sandbox, and AI-driven root cause analysis (RCA).

---

## Architecture Overview

```
+-------------------------------------------------------------------------------+
|                           Client & AI Applications                            |
|  [ React 19 / Tailwind UI ]  [ AI Workload Simulator ]  [ Python OTel SDK ]   |
+---------------------------------------+---------------------------------------+
                                        | (REST / WebSocket / OTLP)
                                        v
+-------------------------------------------------------------------------------+
|                            FastAPI Backend Server                             |
|  - OpenTelemetry Tracing & GenAI Semantics                                    |
|  - AI Composite Health Score Engine (0 - 100%)                                |
|  - Statistical Z-Score Anomaly Detector & RCA Synthesizer                     |
|  - Prometheus Metrics Exporter (/metrics)                                     |
+---------------------------------------+---------------------------------------+
                                        | (Structured Telemetry Events)
                                        v
+-------------------------------------------------------------------------------+
|                      Distributed Event Streaming Bus                          |
|                       Apache Kafka (KRaft / SASL_SSL)                         |
|     Topics: `requests.events` | `trace.spans` | `metric.event`                |
+---------------------------------------+---------------------------------------+
                                        | (Async Consumer Background Workers)
                                        v
+-------------------------------------------------------------------------------+
|                         Persistence & Observability Tier                      |
|  [ PostgreSQL DB ]   [ Redis Cache ]   [ Jaeger Tracing ]   [ Prometheus ]    |
|   Requests & Spans    Sliding Latency     OTLP Spans / UI      Timeseries     |
+-------------------------------------------------------------------------------+
```

---

## ⚡ Key Features

1. **End-to-End Multi-Step Tracing (OpenTelemetry + Jaeger)**:
   - Full trace visualization: `Input Guardrail` -> `Text Embedding` -> `Vector DB Retriever` -> `LLM Generation` -> `Tool Invocation` -> `Quality / Hallucination Evaluation`.
   - Interactive Trace Waterfall & Gantt flamegraph with duration breakdowns and metadata inspection.

2. **AI Composite Health Score (0 - 100%)**:
   - Dynamically calculated metric combining Latency SLA compliance (35%), Error rate (35%), Model prediction quality (20%), and Infrastructure saturation (10%).

3. **Apache Kafka Event Bus**:
   - Decoupled high-throughput event processing across topics `requests.events`, `trace.spans`, and `metric.event`.
   - Supports local Kafka or serverless cloud Kafka (Upstash / Confluent) with SASL authentication.

4. **Token Accounting & Real-time Cost Tracking**:
   - Tracks prompt tokens, completion tokens, and dollar spend ($ USD) per model (GPT-4o, Claude 3.5, Llama 3, Mistral 7B).

5. **AI Prompt & Log Explorer**:
   - Filterable search across prompts, responses, status codes, and latency thresholds with full-text inspection.

6. **Model Comparison & Prompt Playground**:
   - Compare multiple models side-by-side on the same prompt to benchmark latency, token count, cost, and semantic response consistency.

7. **Proactive Alert Engine & AI Root Cause Analysis (RCA)**:
   - Automated rule evaluator (`latency_p95 > 1500ms`, `error_rate > 5%`, `gpu_utilization > 85%`).
   - Generates actionable diagnostic reports explaining the exact bottleneck and remediation steps.

8. **Live AI Workload Simulator**:
   - Built-in traffic generator with interactive controls to simulate nominal workloads, inject vector database latency spikes, power user token blasts, or error storms.

---

## 🛠️ Tech Stack

- **Backend**: FastAPI, Python 3.11+, SQLAlchemy Async, Pydantic v2, Pandas, NumPy, Scikit-learn, OpenTelemetry SDK, Prometheus Client, `aiokafka`.
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Recharts.
- **Event Streaming**: Apache Kafka (KRaft mode / Upstash Kafka / Confluent Cloud).
- **Database & Cache**: PostgreSQL (asyncpg / Neon / Supabase), Redis (Upstash / local Redis).
- **Metrics & Tracing**: Prometheus, Jaeger (OTLP gRPC/HTTP), Grafana.
- **Containers**: Docker & Docker Compose.

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.11+
- Node.js 18+ (with npm)
- Docker & Docker Desktop *(Optional - local standalone mode works out of the box with zero external dependencies)*

---

### Method 1: Local Standalone Launch (Zero Setup Required)

1. **Install Backend Dependencies**:
   ```bash
   pip install -r backend/requirements.txt
   ```

2. **Install Frontend Dependencies**:
   ```bash
   cd frontend
   npm install
   cd ..
   ```

3. **Seed Database with Sample Telemetry**:
   ```bash
   python scripts/seed_data.py
   ```

4. **Start the Platform**:
   - On Windows (PowerShell):
     ```powershell
     .\scripts\start_local.ps1
     ```
   - On Linux/macOS:
     ```bash
     chmod +x scripts/start_local.sh
     ./scripts/start_local.sh
     ```

5. **Open Applications**:
   - **Frontend Dashboard**: [http://localhost:5173](http://localhost:5173)
   - **FastAPI OpenAPI Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
   - **Prometheus Metrics**: [http://localhost:8000/metrics](http://localhost:8000/metrics)

---

### Method 2: Full Docker Compose Launch (All Services in 1 Command)

If you have Docker Desktop installed, run:

```bash
docker compose up -d
```

This launches all containers:
- **Web UI Dashboard**: `http://localhost:5173`
- **FastAPI Backend**: `http://localhost:8000`
- **Kafka Broker**: `localhost:9092`
- **Kafka Web UI**: `http://localhost:8085`
- **PostgreSQL**: `localhost:5432`
- **Redis**: `localhost:6379`
- **Prometheus**: `http://localhost:9090`
- **Jaeger Tracing UI**: `http://localhost:16686`
- **Grafana Dashboards**: `http://localhost:3000` (User: `admin`, Password: `admin`)

---

## 🌐 External Kafka & Cloud Database Integration

You can easily connect the platform to cloud providers (e.g. Upstash, Neon, Confluent):

1. **External Kafka (Upstash Kafka)**:
   - Create a free cluster at [console.upstash.com/kafka](https://console.upstash.com/kafka).
   - Create 3 topics: `requests.events`, `trace.spans`, `metric.event`.
   - Update `.env`:
     ```env
     KAFKA_BOOTSTRAP_SERVERS=your-cluster-endpoint.upstash.io:9092
     KAFKA_SECURITY_PROTOCOL=SASL_SSL
     KAFKA_SASL_MECHANISM=SCRAM-SHA-256
     KAFKA_SASL_USERNAME=your_username
     KAFKA_SASL_PASSWORD=your_password
     ```

2. **External PostgreSQL (Neon / Supabase)**:
   - Update `.env`:
     ```env
     DATABASE_URL=postgresql+asyncpg://username:password@ep-xyz.neon.tech/neondb?sslmode=require
     ```

3. **External Redis (Upstash Redis)**:
   - Update `.env`:
     ```env
     REDIS_URL=rediss://default:password@endpoint.upstash.io:6379
     ```

4. **Real LLM Inference (Optional)**:
   - Add your API keys to `.env` to enable live model calls alongside the built-in simulation engine:
     ```env
     GROQ_API_KEY=gsk_...
     OPENAI_API_KEY=sk-...
     OLLAMA_BASE_URL=http://localhost:11434
     ```

---

## 📊 Core API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Real-time AI Health Score (0-100%), grade, and subsystem statuses |
| `POST` | `/api/request` | Submit prompt; executes multi-step pipeline and publishes OTel traces |
| `GET` | `/api/prompts` | Search and filter stored prompt logs and token breakdowns |
| `GET` | `/api/traces/{trace_id}` | Retrieve full trace tree and span latencies for waterfall view |
| `GET` | `/api/metrics` | Aggregated P50/P90/P95/P99 latency, cost, and time-series |
| `GET` | `/metrics` | Prometheus text scrape format |
| `GET` | `/api/alerts` | List active alert rules and statuses |
| `POST` | `/api/alerts` | Create a new alert rule condition |
| `POST` | `/api/alerts/generate-rca` | Trigger automated AI Root Cause Analysis report |
| `POST` | `/api/model-comparison` | Run prompt across multiple LLMs concurrently |
| `POST` | `/api/simulator/start` | Start background AI workload traffic simulation |
| `WS` | `/api/ws/live-feed` | Live WebSocket streaming telemetry to the frontend |

---

## 🧪 Demonstration & Presentation Scenarios

1. **Scenario 1: Nominal Multi-Step RAG Flow**:
   - Start the simulator on **Normal** mode.
   - Observe live requests flowing into the dashboard.
   - Click on any request row to open the **Trace Waterfall** and examine the exact timing of Guardrail, Embedding, Pinecone Retrieval, and LLM Generation.

2. **Scenario 2: Latency Spike & Incident RCA**:
   - In the simulator toolbar, switch mode to **Latency Spike**.
   - Watch the P95 Latency jump from 250ms to >2000ms.
   - The AI Composite Health Score will drop, and a critical alert will trigger.
   - Open the **Alerts & RCA** tab or click **"Generate AI RCA Report"** to see automated diagnosis explaining the vector retrieval bottleneck and remediation steps.

3. **Scenario 3: Multi-Model Benchmark**:
   - Open the **Model Comparison Sandbox** tab.
   - Select `llama-3-8b`, `gpt-4o`, and `mistral-7b`.
   - Click **Run Side-by-Side Benchmark** to compare real-time latency, token usage, cost, and semantic consistency.
