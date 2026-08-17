import datetime
import logging
from typing import List, Dict, Any
from sqlalchemy import select
from app.database import AsyncSessionLocal
from app.models.schema import AlertRule, IncidentReport
from app.observability.prometheus_metrics import AI_ACTIVE_ALERTS_TOTAL
from app.analytics.rca_engine import generate_rca_incident_report
from app.api.websocket import websocket_manager

logger = logging.getLogger("ai_obs.services.alert")

async def evaluate_alerts_against_metrics(
    metrics_snapshot: Dict[str, float],
    recent_spans: List[Dict[str, Any]]
) -> List[Dict[str, Any]]:
    """Evaluates active alert rules and creates incident reports on state change."""
    triggered_list = []
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(AlertRule).where(AlertRule.active == True))
        rules = result.scalars().all()

        crit_count = 0
        warn_count = 0

        for rule in rules:
            current_val = metrics_snapshot.get(rule.metric_name)
            if current_val is None:
                continue

            # Check threshold condition
            triggered = False
            if rule.operator == ">" and current_val > rule.threshold:
                triggered = True
            elif rule.operator == ">=" and current_val >= rule.threshold:
                triggered = True
            elif rule.operator == "<" and current_val < rule.threshold:
                triggered = True
            elif rule.operator == "<=" and current_val <= rule.threshold:
                triggered = True
            elif rule.operator == "==" and current_val == rule.threshold:
                triggered = True

            if triggered:
                if rule.severity == "CRITICAL":
                    crit_count += 1
                else:
                    warn_count += 1

                # If newly triggered, record incident report
                if not rule.is_triggered:
                    rule.is_triggered = True
                    rule.last_triggered = datetime.datetime.utcnow()

                    rca = generate_rca_incident_report(
                        incident_type=rule.metric_name,
                        recent_spans=recent_spans,
                        avg_latency_ms=metrics_snapshot.get("avg_latency_ms", 0.0),
                        error_rate=metrics_snapshot.get("error_rate", 0.0),
                        gpu_ratio=metrics_snapshot.get("gpu_utilization", 0.3)
                    )

                    inc_report = IncidentReport(
                        title=f"Alert Triggered: {rule.name} ({rule.metric_name} {rule.operator} {rule.threshold})",
                        severity=rule.severity,
                        root_cause_summary=rca["root_cause_summary"],
                        affected_service=rca["affected_service"],
                        recommended_action=rca["recommended_action"],
                        metrics_snapshot=rca["metrics_snapshot"],
                        timestamp=datetime.datetime.utcnow()
                    )
                    session.add(inc_report)

                    await websocket_manager.broadcast({
                        "type": "ALERT_TRIGGERED",
                        "data": {
                            "alert_id": rule.alert_id,
                            "name": rule.name,
                            "metric_name": rule.metric_name,
                            "current_value": current_val,
                            "threshold": rule.threshold,
                            "severity": rule.severity,
                            "rca_summary": rca["root_cause_summary"]
                        }
                    })

                triggered_list.append({
                    "alert_id": rule.alert_id,
                    "name": rule.name,
                    "metric": rule.metric_name,
                    "current": current_val,
                    "threshold": rule.threshold,
                    "severity": rule.severity
                })
            else:
                rule.is_triggered = False

        AI_ACTIVE_ALERTS_TOTAL.labels(severity="CRITICAL").set(crit_count)
        AI_ACTIVE_ALERTS_TOTAL.labels(severity="WARNING").set(warn_count)
        await session.commit()

    return triggered_list

async def get_active_alerts() -> List[Dict[str, Any]]:
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(AlertRule).where(AlertRule.active == True, AlertRule.is_triggered == True)
        )
        alerts = result.scalars().all()
        return [
            {
                "alert_id": a.alert_id,
                "name": a.name,
                "metric_name": a.metric_name,
                "operator": a.operator,
                "threshold": a.threshold,
                "severity": a.severity,
                "last_triggered": a.last_triggered.isoformat() if a.last_triggered else None
            }
            for a in alerts
        ]
