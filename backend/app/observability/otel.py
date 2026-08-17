import logging
from contextlib import asynccontextmanager
from typing import Dict, Any, Optional
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor, ConsoleSpanExporter
from opentelemetry.sdk.resources import Resource
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from app.config import settings

logger = logging.getLogger("ai_obs.observability.otel")

_tracer_initialized: bool = False

def init_tracer():
    global _tracer_initialized
    if _tracer_initialized:
        return

    resource = Resource.create({
        "service.name": settings.OTEL_SERVICE_NAME,
        "service.version": "1.0.0",
        "deployment.environment": settings.APP_ENV,
    })

    provider = TracerProvider(resource=resource)

    # Attempt to attach OTLP Exporter to Jaeger / OTel Collector
    try:
        otlp_exporter = OTLPSpanExporter(
            endpoint=settings.OTEL_EXPORTER_OTLP_ENDPOINT,
            insecure=True,
            timeout=3
        )
        provider.add_span_processor(BatchSpanProcessor(otlp_exporter))
        logger.info(f"OTLP Span Exporter connected to {settings.OTEL_EXPORTER_OTLP_ENDPOINT}")
    except Exception as e:
        logger.warning(f"Could not connect to OTLP collector ({settings.OTEL_EXPORTER_OTLP_ENDPOINT}): {e}. Using console exporter fallback.")
        provider.add_span_processor(BatchSpanProcessor(ConsoleSpanExporter()))

    trace.set_tracer_provider(provider)
    _tracer_initialized = True
    logger.info("OpenTelemetry TracerProvider initialized successfully.")

def get_tracer():
    return trace.get_tracer("ai-observability-platform", "1.0.0")

@asynccontextmanager
async def trace_step(
    operation_name: str,
    attributes: Optional[Dict[str, Any]] = None,
    service_name: str = "ai-pipeline"
):
    """Context manager for tracing an AI pipeline step with OpenTelemetry."""
    tracer = get_tracer()
    with tracer.start_as_current_span(operation_name) as span:
        if attributes:
            for k, v in attributes.items():
                if isinstance(v, (str, bool, int, float)):
                    span.set_attribute(k, v)
                else:
                    span.set_attribute(k, str(v))
        span.set_attribute("service.name", service_name)
        try:
            yield span
            span.set_status(trace.StatusCode.OK)
        except Exception as e:
            span.set_status(trace.StatusCode.ERROR, description=str(e))
            span.record_exception(e)
            raise
