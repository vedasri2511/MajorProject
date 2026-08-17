"""
Seed script to generate realistic initial AI requests, traces, spans, and metrics
so the dashboard has rich data on first launch.
"""
import sys
import os
import asyncio
import random
import datetime

# Add backend directory to sys.path
sys.path.append(os.path.join(os.path.dirname(__file__), "..", "backend"))

from sqlalchemy import select
from app.database import init_db, AsyncSessionLocal
from app.models.schema import RequestLog, TraceSpan, AlertRule, ModelRegistry, IncidentReport

SAMPLE_PROMPTS = [
    ("Summarize the architectural differences between Transformer and SSM state space models.", "llama-3-8b", "alice_ml", 0.94),
    ("Extract the key financial risk factors from the Q3 earnings transcript for Alpha Corp.", "gpt-4o", "corp_analyst_2", 0.98),
    ("Write a high-performance Rust function to calculate rolling window Z-scores.", "claude-3-5-sonnet", "dev_bob", 0.96),
    ("Explain the semantic conventions for GenAI in OpenTelemetry specification.", "llama-3-8b", "dev_bob", 0.92),
    ("Generate a synthetic test dataset for evaluating multi-tenant vector database isolation.", "mistral-7b", "qa_lead", 0.91),
    ("What are the advantages of using Apache Kafka over RabbitMQ for high-throughput telemetry ingestion?", "llama-3-8b", "alice_ml", 0.95),
    ("Diagnose the memory leak in this PyTorch distributed data parallel training script.", "gpt-4o", "power_user_vip", 0.99),
    ("Draft a technical RFC for migrating monolithic logging to OpenTelemetry distributed tracing.", "claude-3-5-sonnet", "tech_arch", 0.97),
    ("How does vLLM optimize continuous batching for speculative decoding models?", "llama-3-8b", "mlops_engineer", 0.93),
    ("Write a SQL query to calculate 95th percentile query latencies grouped by tenant.", "mistral-7b", "data_team", 0.89),
    ("Evaluate Pinecone vs Qdrant vs Milvus for hybrid keyword and dense vector search.", "gpt-4o", "alice_ml", 0.97),
    ("Design an anomaly detection rule for detecting token cost spikes in multi-agent workflows.", "claude-3-5-sonnet", "tech_arch", 0.98),
]

async def seed_data():
    print("Initializing database tables...")
    await init_db()

    async with AsyncSessionLocal() as session:
        # Check if already seeded
        existing_check = await session.execute(select(RequestLog).limit(1))
        if existing_check.scalars().first():
            print("Database already contains telemetry data. Skipping seeding.")
            return

        now = datetime.datetime.utcnow()
        print("Generating historical requests and multi-step spans...")

        for i in range(40):
            sample = random.choice(SAMPLE_PROMPTS)
            prompt_text, model, user, eval_score = sample
            unique_suffix = f"{int(now.timestamp()) % 100000}-{i:03d}"
            req_id = f"req-seed-{unique_suffix}"
            trace_id = f"trace-seed-{unique_suffix}"

            # Distribute timestamps across last 12 hours
            time_offset = datetime.timedelta(minutes=random.randint(5, 720))
            ts = now - time_offset

            # Occasional latency spike or error
            is_spike = (i % 7 == 0)
            is_error = (i == 13 or i == 27)

            dur_guard = random.uniform(10.0, 20.0)
            dur_emb = random.uniform(25.0, 45.0)
            dur_ret = random.uniform(800.0, 1800.0) if is_spike else random.uniform(40.0, 90.0)
            dur_llm = random.uniform(150.0, 350.0)
            dur_tool = random.uniform(15.0, 30.0)
            dur_eval = random.uniform(10.0, 25.0)

            total_lat = dur_guard + dur_emb + dur_ret + dur_llm + dur_tool + dur_eval

            words = len(prompt_text.split())
            tokens_in = words * 2 + random.randint(20, 50)
            tokens_out = random.randint(60, 240) if not is_error else 0

            # Cost calculation
            cost_rate_in = 0.005 if "4o" in model else (0.003 if "claude" in model else 0.0002)
            cost_rate_out = 0.015 if "4o" in model else (0.015 if "claude" in model else 0.0002)
            cost = (tokens_in / 1000.0 * cost_rate_in) + (tokens_out / 1000.0 * cost_rate_out)

            status = "ERROR" if is_error else "SUCCESS"
            err_msg = "Upstream Provider 504 Gateway Timeout" if is_error else None

            req = RequestLog(
                request_id=req_id,
                trace_id=trace_id,
                user_id=user,
                model=model,
                prompt_text=prompt_text,
                response_text=f"Processed analysis for '{prompt_text[:35]}...' using {model}." if not is_error else None,
                tokens_in=tokens_in,
                tokens_out=tokens_out,
                cost=round(cost, 6),
                latency_ms=round(total_lat, 2),
                status=status,
                error_message=err_msg,
                evaluation_score=eval_score if not is_error else 0.0,
                meta_attributes={"env": "production", "region": "us-east-1"},
                timestamp=ts
            )
            session.add(req)

            # Add spans
            spans_def = [
                ("guardrail-service", "input_guardrail", dur_guard, "OK", {"safety": "PASSED"}),
                ("embedding-service", "text_embedding", dur_emb, "OK", {"dim": 1536}),
                ("retriever-service", "vector_retriever", dur_ret, "OK", {"top_k": 3, "index": "kb-v2"}),
                ("llm-inference", "llm_generation", dur_llm, "ERROR" if is_error else "OK", {"model": model, "temperature": 0.7}),
                ("tools-agent", "tool_calculator", dur_tool, "OK", {"tool": "verifier"}),
                ("eval-service", "quality_evaluation", dur_eval, "OK", {"metric": "faithfulness"}),
            ]

            span_start = ts
            for svc, op, dur, stat, attr in spans_def:
                sp = TraceSpan(
                    span_id=f"span-{req_id}-{op}",
                    trace_id=trace_id,
                    request_id=req_id,
                    parent_span_id=None,
                    service_name=svc,
                    operation=op,
                    duration_ms=round(dur, 2),
                    status_code=stat,
                    attributes=attr,
                    start_time=span_start
                )
                session.add(sp)
                span_start += datetime.timedelta(milliseconds=dur)

        # Seed an Incident Report
        inc = IncidentReport(
            title="Vector DB Retrieval Latency Spike (HNSW Index Contention)",
            severity="CRITICAL",
            root_cause_summary="Vector retriever step latency spiked to 1420ms due to un-indexed collection scan during embedding burst.",
            affected_service="retriever-service",
            recommended_action="1. Scale vector database read replicas.\n2. Enable Redis vector embedding cache.\n3. Increase index ef_search value.",
            metrics_snapshot={"avg_latency_ms": 1420.5, "error_rate_percent": 0.0, "gpu_utilization_percent": 34.2},
            timestamp=now - datetime.timedelta(hours=2)
        )
        session.add(inc)

        await session.commit()
        print("Seeding completed successfully with 40 requests, 240 spans, and 1 incident report!")

if __name__ == "__main__":
    asyncio.run(seed_data())
