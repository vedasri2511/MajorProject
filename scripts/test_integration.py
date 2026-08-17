import sys
import os
import asyncio

# Ensure backend directory is in path
sys.path.append(os.path.join(os.path.dirname(__file__), "..", "backend"))

async def run_integration_tests():
    from app.main import app, lifespan
    from app.database import init_db
    from httpx import ASGITransport, AsyncClient

    # Run within application lifespan so Kafka consumer and DB are active
    async with lifespan(app):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            print("[1/6] Testing GET /api/health...")
            res = await client.get("/api/health")
            assert res.status_code == 200
            health = res.json()
            print(f"      Status: {health.get('status')}, Health Score: {health.get('ai_health_score')}%, Grade: {health.get('health_grade')}")

            print("[2/6] Testing GET /api/metrics...")
            m_res = await client.get("/api/metrics")
            assert m_res.status_code == 200
            metrics = m_res.json()
            print(f"      Total Inferences: {metrics.get('total_requests')}, P95 Latency: {metrics.get('p95_latency_ms')}ms")

            print("[3/6] Testing GET /metrics (Prometheus scrape)...")
            prom_res = await client.get("/metrics")
            assert prom_res.status_code == 200
            assert "ai_requests_total" in prom_res.text
            print("      Prometheus scrape metrics verified.")

            print("[4/6] Testing POST /api/request (Multi-Step Pipeline & Tracing)...")
            post_res = await client.post("/api/request", json={
                "prompt": "What are the key trade-offs in vector indexing algorithms?",
                "model": "llama-3-8b"
            })
            assert post_res.status_code == 200
            req_data = post_res.json()
            trace_id = req_data.get("trace_id")
            print(f"      Request executed! Trace ID: {trace_id}, Latency: {req_data.get('latency_ms')}ms, Spans: {len(req_data.get('spans', []))}")

            # Allow background consumer a moment to process the event
            await asyncio.sleep(0.5)

            print("[5/6] Testing GET /api/traces/{trace_id}...")
            trace_res = await client.get(f"/api/traces/{trace_id}")
            assert trace_res.status_code == 200
            trace_json = trace_res.json()
            print(f"      Trace spans retrieved: {trace_json.get('total_spans')} spans, duration: {trace_json.get('total_duration_ms')}ms")

            print("[6/6] Testing POST /api/model-comparison...")
            comp_res = await client.post("/api/model-comparison", json={
                "prompt": "Explain RAG architecture in 1 sentence.",
                "models": ["llama-3-8b", "mistral-7b"]
            })
            assert comp_res.status_code == 200
            comp_data = comp_res.json()
            print(f"      Model comparison completed across {len(comp_data.get('results', []))} models.")

            print("\n==========================================")
            print(">>> ALL 6 INTEGRATION TESTS PASSED 100% <<<")
            print("==========================================")

if __name__ == "__main__":
    asyncio.run(run_integration_tests())
