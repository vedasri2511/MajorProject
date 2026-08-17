from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.models.schema import AlertRule, IncidentReport, RequestLog, TraceSpan
from app.models.pydantic_models import (
    AlertRuleCreate,
    AlertRuleResponse,
    IncidentReportResponse
)
from app.analytics.rca_engine import generate_rca_incident_report
from app.observability.prometheus_metrics import update_system_metrics

router = APIRouter(prefix="/api/alerts", tags=["Alerts & Root Cause Analysis"])

@router.get("", response_model=List[AlertRuleResponse])
async def list_alert_rules(db: AsyncSession = Depends(get_db)):
    """List all defined alert rules and their current statuses."""
    result = await db.execute(select(AlertRule).order_by(desc(AlertRule.created_at)))
    return result.scalars().all()

@router.post("", response_model=AlertRuleResponse)
async def create_alert_rule(rule_in: AlertRuleCreate, db: AsyncSession = Depends(get_db)):
    """Create a new alert rule definition."""
    rule = AlertRule(
        name=rule_in.name,
        metric_name=rule_in.metric_name,
        operator=rule_in.operator,
        threshold=rule_in.threshold,
        duration_sec=rule_in.duration_sec,
        severity=rule_in.severity,
        active=rule_in.active,
        is_triggered=False
    )
    db.add(rule)
    await db.commit()
    await db.refresh(rule)
    return rule

@router.delete("/{alert_id}")
async def delete_alert_rule(alert_id: str, db: AsyncSession = Depends(get_db)):
    """Delete an alert rule."""
    result = await db.execute(select(AlertRule).where(AlertRule.alert_id == alert_id))
    rule = result.scalars().first()
    if not rule:
        raise HTTPException(status_code=404, detail="Alert rule not found")
    await db.delete(rule)
    await db.commit()
    return {"message": f"Alert rule {alert_id} deleted successfully"}

@router.get("/incidents", response_model=List[IncidentReportResponse])
async def list_incident_reports(db: AsyncSession = Depends(get_db)):
    """Fetch synthesized AI incident reports with root-cause diagnostics."""
    result = await db.execute(select(IncidentReport).order_by(desc(IncidentReport.timestamp)).limit(20))
    return result.scalars().all()

@router.post("/generate-rca", response_model=IncidentReportResponse)
async def trigger_rca_analysis(db: AsyncSession = Depends(get_db)):
    """Manually trigger AI Root Cause Analysis against recent telemetry."""
    # Pull recent spans and requests
    spans_res = await db.execute(select(TraceSpan).order_by(desc(TraceSpan.start_time)).limit(20))
    spans = spans_res.scalars().all()
    spans_data = [{"operation": s.operation, "duration_ms": s.duration_ms} for s in spans]

    reqs_res = await db.execute(select(RequestLog).order_by(desc(RequestLog.timestamp)).limit(30))
    reqs = reqs_res.scalars().all()

    avg_lat = sum(r.latency_ms for r in reqs) / len(reqs) if reqs else 220.0
    err_rate = sum(1 for r in reqs if r.status == "ERROR") / len(reqs) if reqs else 0.0
    sys = update_system_metrics()

    slowest_op = None
    if spans_data:
        slowest_op = max(spans_data, key=lambda x: x["duration_ms"])["operation"]

    rca = generate_rca_incident_report(
        incident_type="manual_trigger",
        recent_spans=spans_data,
        avg_latency_ms=avg_lat,
        error_rate=err_rate,
        gpu_ratio=sys.get("gpu_ratio", 0.3),
        slowest_operation=slowest_op
    )

    report = IncidentReport(
        title=f"Manual Diagnostic: {rca['title']}",
        severity=rca["severity"],
        root_cause_summary=rca["root_cause_summary"],
        affected_service=rca["affected_service"],
        recommended_action=rca["recommended_action"],
        metrics_snapshot=rca["metrics_snapshot"]
    )
    db.add(report)
    await db.commit()
    await db.refresh(report)
    return report
