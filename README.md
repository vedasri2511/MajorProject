# AI Infrastructure Observability Platform

An open-source, self-hosted **AI Infrastructure Observability Platform** for monitoring and diagnosing modern AI systems such as **LLM applications, RAG pipelines, and AI agents**.

The platform unifies **AI application telemetry** and **underlying infrastructure telemetry** into a single observability system. It provides end-to-end request tracing, real-time metrics, prompt and response analytics, token/cost tracking, alerting, model comparison, anomaly detection, and **evidence-based Root Cause Analysis (RCA)**.

The central research focus of this project is **Root Cause Analysis**. The RCA component will implement the methodology presented in the research paper **"Holistic_Root_Cause_Analysis_for_Failures_in_Cloud-Native_Systems_Through_Observability_Data"** as the baseline and investigate improvements specifically for modern AI systems by correlating AI-level behavior with infrastructure-level signals.

---

## 🎯 Project Motivation

Modern AI applications are no longer single services.

A single user request may pass through:

```text
User Request
     ↓
API Gateway
     ↓
Input Processing / Guardrails
     ↓
Embedding Model
     ↓
Retriever / Vector Database
     ↓
LLM
     ↓
Tool / External Service
     ↓
Response / Evaluation
```

At the same time, every component depends on underlying infrastructure:

```text
CPU
RAM
GPU / VRAM
Network
Database
Vector Database
Redis / Cache
Kafka
Container / Service Health
```

Traditional infrastructure monitoring can identify CPU, memory, GPU, or database problems, while AI observability tools can identify prompts, tokens, model latency, and traces.

However, engineers still need to answer the more important question:

> **Why did the AI request fail, slow down, become expensive, or degrade in quality?**

This project addresses that problem by correlating **AI telemetry + distributed traces + infrastructure telemetry + system events** and using them for automated diagnosis.

---

# 🔬 Research Direction

The **Root Cause Analysis component** is a major research component of this project.

### Research Baseline

The project will use the research paper:

> **"Holistic_Root_Cause_Analysis_for_Failures_in_Cloud-Native_Systems_Through_Observability_Data"**

as the baseline methodology for Root Cause Analysis.

The research workflow is:

```text
                 Base Research Paper
                         ↓
              Baseline RCA Implementation
                         ↓
               Experimental Evaluation
                         ↓
                Identify Limitations
                         ↓
               Proposed RCA Improvements
                         ↓
       AI + Infrastructure Cross-Layer Correlation
                         ↓
              Controlled Fault Injection
                         ↓
                Quantitative Evaluation
                         ↓
                 Research Contribution
```

Our objective is not simply to generate an AI-written incident summary.

The RCA engine should identify a probable root cause using **telemetry evidence and cross-layer correlations**, explain why that component is considered the root cause, and provide supporting evidence.

The research evaluation will compare the **baseline RCA approach** against our proposed improvements.

---

# 🧠 Core Objectives

The platform aims to provide:

- End-to-end observability for AI applications
- Distributed tracing across multi-step AI workflows
- Unified AI and infrastructure telemetry
- Real-time performance monitoring
- Token and cost intelligence
- AI system health scoring
- Proactive anomaly detection and alerting
- Evidence-based Root Cause Analysis
- Cross-layer AI ↔ infrastructure correlation
- Historical request and incident analysis
- Model comparison
- Request replay and testing
- Controlled failure injection for RCA evaluation
- Self-hosted, open-source deployment

---

# 🏗️ Architecture

```text
┌─────────────────────────────────────────────────────────────────────┐
│                         AI Applications                             │
│                                                                     │
│  LLM Apps │ RAG Apps │ AI Agents │ Workload Simulator              │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                    REST / WebSocket / OTLP
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         FastAPI Backend                             │
│                                                                     │
│  Request API │ Telemetry Ingestion │ Health Score │ Alert Engine   │
│  RCA Engine  │ Analytics API       │ Model Registry                │
└───────────────────────┬───────────────────────────┬─────────────────┘
                        │                           │
                        │ Telemetry Events          │ OTel
                        ▼                           ▼
┌──────────────────────────────┐       ┌──────────────────────────────┐
│       Apache Kafka           │       │       OpenTelemetry          │
│                              │       │                              │
│ requests.events              │       │ Traces / Metrics / Context   │
│ trace.spans                  │       └──────────────┬───────────────┘
│ metric.events                │                      │
└──────────────┬───────────────┘                      ▼
               │                           ┌──────────────────────┐
               │                           │        Jaeger        │
               │                           │   Trace Backend/UI   │
               │                           └──────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         Storage Layer                               │
│                                                                     │
│       PostgreSQL                  Redis                             │
│       Request Logs               Live Counters                      │
│       Metadata                   Cache / State                     │
│       Incidents                  Aggregations                      │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    Metrics & Visualization                          │
│                                                                     │
│       Prometheus              Grafana             React Dashboard   │
│       Time-Series             Infra/AI           Custom UI          │
│       Metrics                 Dashboards         RCA / Alerts       │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     Intelligence Layer                             │
│                                                                     │
│  Anomaly Detection │ Health Score │ Cost Analytics                 │
│  RCA               │ Correlation  │ Incident Analysis              │
│  Model Comparison  │ Replay       │ RCA Evaluation                 │
└─────────────────────────────────────────────────────────────────────┘
```

---

# 🔍 Core Features

## 1. End-to-End AI Request Tracing

Every AI request receives a unique trace context.

A typical trace may contain:

```text
Request
 ├── Input Processing
 ├── Embedding
 ├── Retrieval
 │    └── Vector Database Query
 ├── LLM Generation
 ├── Tool Invocation
 └── Response / Evaluation
```

OpenTelemetry is used for distributed tracing and Jaeger is used as the tracing backend and visualization layer.

---

## 2. Unified AI + Infrastructure Telemetry

The platform collects two major categories of telemetry.

### AI Telemetry

- Request count
- Request latency
- Input tokens
- Output tokens
- Total tokens
- Model
- Model version
- Prompt metadata
- Response metadata
- Failure status
- Retrieval latency
- Tool invocation latency
- Quality/evaluation signals
- Estimated cost

### Infrastructure Telemetry

- CPU utilization
- Memory utilization
- GPU utilization
- GPU memory / VRAM
- Disk usage
- Network metrics
- Database latency
- Vector database latency
- Redis/cache metrics
- Kafka/service health
- Container/service performance

The common trace/request context allows these signals to be correlated.

---

# 💰 Token & Cost Intelligence

The platform tracks:

- Input token usage
- Output token usage
- Total token usage
- Cost per request
- Cost per model
- Cost per user
- Cost over time
- High-cost requests
- Budget thresholds

For local models, cost estimation can optionally incorporate configurable inference/resource costs.

---

# ❤️ AI Infrastructure Health Score

The platform provides a configurable **AI Infrastructure Health Score (0–100)**.

The score can incorporate:

- Latency
- Error rate
- Infrastructure saturation
- Model quality
- Request reliability
- Resource health

The weighting methodology will be evaluated and refined experimentally rather than treated as a fixed arbitrary formula.

---

# 🚨 Alert & Incident Engine

The platform supports threshold-based and analytical alerts such as:

```text
P95 latency > threshold
Error rate > threshold
GPU utilization > threshold
Database latency > threshold
Token usage > budget
Service failure
Anomaly detected
```

Alerts are linked to relevant requests, traces, metrics, and incidents whenever possible.

---

# 🔬 Root Cause Analysis

RCA is one of the central components of the platform.

Instead of simply detecting:

```text
Latency increased
```

the platform attempts to determine:

```text
Observed Incident
        ↓
Latency increase
        ↓
Trace decomposition
        ↓
Retriever latency increased
        ↓
Database query latency increased
        ↓
Infrastructure correlation
        ↓
Database identified as probable root cause
```

An RCA result should contain:

```text
Incident
Root Cause
Affected Component
Supporting Evidence
Contributing Factors
Affected Requests
Confidence
Timeline
Recommended Investigation / Remediation
```

The RCA engine will be implemented first using the baseline methodology from the selected research paper and then extended as part of the project's research contribution.

---

# 🔗 Cross-Layer Correlation

A major objective is to connect AI-level symptoms with infrastructure-level causes.

Example:

```text
LLM Request Latency
        │
        ├── Embedding latency       Normal
        ├── Retrieval latency       High
        ├── LLM latency             Normal
        │
        └── Infrastructure
              ├── CPU               Normal
              ├── GPU               Normal
              ├── Redis             Normal
              └── Database latency  High
```

The system should be able to use these correlated signals as evidence for RCA.

This cross-layer correlation is a key differentiator of the platform.

---

# 🧪 Controlled Failure Injection

A built-in workload simulator will generate reproducible AI workloads and controlled failure scenarios.

Example scenarios:

- Normal workload
- Retriever latency spike
- Database slowdown
- LLM latency spike
- LLM timeout
- GPU saturation
- Redis/cache degradation
- High-token request
- Error storm
- Service failure
- Cascading failure

Each injected incident can have an associated **ground-truth root cause**.

This enables quantitative evaluation of the RCA system.

---

# 📊 RCA Evaluation Framework

The platform will support controlled experiments comparing:

```text
Baseline RCA
     vs
Improved RCA
```

Evaluation metrics may include:

- Root Cause Accuracy
- Precision
- Recall
- False Positive Rate
- False Negative Rate
- Detection Time
- Diagnosis Time
- RCA Confidence
- Robustness under different workloads
- Performance overhead

The goal is to demonstrate measurable improvement rather than only presenting qualitative RCA examples.

---

# 📈 Observability Dashboard

The React dashboard will provide views for:

### Overview

- AI Health Score
- Request throughput
- Error rate
- Latency
- Token usage
- Cost
- Active incidents

### Request Explorer

- Requests
- Prompts
- Responses
- Models
- Tokens
- Latency
- Status
- Cost

### Trace Explorer

- Trace tree
- Span durations
- Service dependencies
- AI operation metadata

### Infrastructure

- CPU
- RAM
- GPU
- VRAM
- Database
- Redis
- Kafka
- Service health

### Alerts & Incidents

- Active alerts
- Historical incidents
- Severity
- Timeline
- RCA results

### RCA

- Probable root cause
- Evidence
- Correlated telemetry
- Affected components
- Confidence
- Incident timeline

### Model Comparison

Compare models using the same prompt based on:

- Response
- Latency
- Tokens
- Cost
- Quality/evaluation metrics

---

# 🛠️ Technology Stack

| Layer             | Technology                          |
| ----------------- | ----------------------------------- |
| Backend           | FastAPI, Python                     |
| Frontend          | React, TypeScript                   |
| Styling           | Tailwind CSS                        |
| Event Streaming   | Apache Kafka                        |
| Database          | PostgreSQL                          |
| Cache             | Redis                               |
| Metrics           | Prometheus                          |
| Tracing           | OpenTelemetry + Jaeger              |
| Visualization     | Grafana                             |
| Analytics         | Python, Pandas, NumPy, Scikit-learn |
| Containers        | Docker + Docker Compose             |
| Local LLM         | Ollama + open-source models         |
| API Communication | REST + WebSocket                    |
| Testing           | Pytest / integration testing        |

The platform is designed around open-source technologies and self-hosted deployment.

---

# 📡 Core API

| Method | Endpoint                  | Description                      |
| ------ | ------------------------- | -------------------------------- |
| GET    | `/api/health`             | AI infrastructure health summary |
| POST   | `/api/request`            | Submit an AI request             |
| GET    | `/api/traces/{trace_id}`  | Retrieve request trace           |
| GET    | `/api/metrics`            | Retrieve aggregated metrics      |
| GET    | `/api/prompts`            | Search stored prompts/responses  |
| GET    | `/api/alerts`             | Retrieve alerts                  |
| POST   | `/api/alerts`             | Create/update alert rule         |
| POST   | `/api/incidents`          | Create or register incident      |
| GET    | `/api/incidents`          | Retrieve incidents               |
| GET    | `/api/incidents/{id}`     | Retrieve incident details        |
| POST   | `/api/incidents/{id}/rca` | Run RCA                          |
| POST   | `/api/model-comparison`   | Compare models                   |
| POST   | `/api/replay`             | Replay historical request        |
| POST   | `/api/simulator/start`    | Start workload simulation        |
| GET    | `/metrics`                | Prometheus metrics               |
| WS     | `/api/ws/live-feed`       | Stream live telemetry            |

The API will evolve as the RCA and experimental framework are implemented.

---

# 🗃️ Data Model

Core PostgreSQL entities include:

```text
users
requests
traces
alerts
incidents
models
metrics
```

Important request fields include:

```text
request_id
trace_id
user_id
model
model_version
prompt
response
tokens_in
tokens_out
cost
latency
status
timestamp
metadata
```

Infrastructure and AI telemetry will retain identifiers required for cross-layer correlation.

OpenTelemetry traces remain managed by the tracing backend, while PostgreSQL stores the application-level metadata required for analysis.

---

# 🐳 Deployment

The primary deployment model is local/self-hosted using Docker Compose.

```text
Docker Compose
├── FastAPI
├── React
├── Kafka
├── PostgreSQL
├── Redis
├── Prometheus
├── Jaeger
└── Grafana
```

The project does not require proprietary cloud services for the core demonstration.

Optional cloud deployments can be added later for scalability experiments.

---

# 🚀 Quick Start

## Prerequisites

- Python 3.11+
- Node.js
- Docker
- Docker Compose
- Git

## Start Infrastructure

```bash
docker compose up -d
```

## Start Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Start Frontend

```bash
cd frontend
npm install
npm run dev
```

The exact commands may evolve with the repository structure.

---

# 🧪 Demonstration Scenarios

## Scenario 1 — Normal AI Workload

Generate a continuous stream of AI requests.

Demonstrate:

- Request throughput
- Latency
- Token usage
- Cost
- Infrastructure utilization
- End-to-end traces

---

## Scenario 2 — Retrieval / Database Latency Incident

Inject latency into the retrieval/database layer.

Expected flow:

```text
Latency Increase
      ↓
Alert
      ↓
Trace Analysis
      ↓
Retriever Slow
      ↓
Database Latency Correlation
      ↓
RCA
      ↓
Probable Database/Retrieval Root Cause
```

---

## Scenario 3 — Infrastructure Saturation

Simulate high CPU/GPU utilization and observe its impact on AI requests.

Demonstrate the relationship between:

```text
Infrastructure Saturation
        ↓
AI Request Latency
        ↓
Health Score
        ↓
Alert
        ↓
RCA
```

---

## Scenario 4 — High Token / Cost Incident

Generate high-token requests.

Demonstrate:

- Token spike
- Cost increase
- Budget alert
- High-cost request identification
- User/model cost analysis

---

## Scenario 5 — Multi-Model Comparison

Run the same prompt through multiple models.

Compare:

- Latency
- Token usage
- Cost
- Response
- Quality/evaluation metrics

---

## Scenario 6 — RCA Research Experiment

Run controlled failure scenarios with known ground-truth causes.

```text
Fault Injection
      ↓
Telemetry Collection
      ↓
Baseline RCA
      ↓
Improved RCA
      ↓
Compare Results
      ↓
Calculate Evaluation Metrics
```

This scenario is specifically intended to support the project's research evaluation.

---

# 📚 Research Contribution

The project will investigate how observability can improve root cause diagnosis for AI systems.

The research process will focus on:

1. Implementing the selected base-paper RCA methodology.
2. Building a unified AI + infrastructure telemetry environment.
3. Establishing controlled incident scenarios.
4. Measuring baseline RCA performance.
5. Identifying limitations in AI-specific and cross-layer incidents.
6. Designing improved RCA mechanisms.
7. Evaluating the proposed approach against the baseline.
8. Reporting quantitative results.

Potential research contributions include:

- AI-aware cross-layer RCA
- Correlation of AI traces with infrastructure telemetry
- Evidence-based root cause explanations
- Controlled AI infrastructure failure evaluation
- Improved diagnosis of cascading failures
- Confidence-aware RCA
- Quantitative comparison of baseline and proposed RCA approaches

The exact final contribution will be determined after implementing and experimentally evaluating the baseline methodology.

---

# 🗺️ Project Roadmap

### Phase 1 — Foundation

- Repository setup
- Architecture
- FastAPI
- React dashboard
- PostgreSQL
- Redis
- Kafka

### Phase 2 — Observability

- OpenTelemetry
- Jaeger
- Prometheus
- Grafana
- AI telemetry
- Infrastructure telemetry
- Request tracing

### Phase 3 — Intelligence

- Health Score
- Cost analytics
- Alerts
- Anomaly detection
- Prompt analytics

### Phase 4 — RCA Research

- Study base paper
- Implement baseline RCA
- Build incident model
- Implement cross-layer correlation
- Failure injection
- RCA evidence generation

### Phase 5 — Research Improvement

- Identify baseline limitations
- Develop proposed RCA improvements
- Run controlled experiments
- Compare baseline vs proposed approach
- Measure RCA performance

### Phase 6 — Finalization

- Integration testing
- Performance testing
- Demonstration scenarios
- Documentation
- Research paper
- Final project report

---

# 📜 License

This project is intended as an open-source academic and research project.

The final license will be selected by the project team before public release.

---

# ⭐ Project Vision

The long-term goal is to build an open-source observability platform that helps AI engineers answer:

> **What happened?**

> **Where did it happen?**

> **Why did it happen?**

> **Which AI and infrastructure components contributed to it?**

> **What evidence supports the diagnosis?**

> **How confident are we in the identified root cause?**

Instead of monitoring AI systems and infrastructure separately, the platform aims to provide a **holistic view of the entire AI infrastructure stack** and use that unified visibility to improve automated Root Cause Analysis.
