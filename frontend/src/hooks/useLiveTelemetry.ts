import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { wsClient } from '../services/websocket';
import {
  HealthData,
  AggregatedMetricsData,
  RequestLogData,
  AlertRuleData,
  IncidentReportData,
} from '../types';

export function useLiveTelemetry() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [metrics, setMetrics] = useState<AggregatedMetricsData | null>(null);
  const [recentRequests, setRecentRequests] = useState<RequestLogData[]>([]);
  const [alerts, setAlerts] = useState<AlertRuleData[]>([]);
  const [incidents, setIncidents] = useState<IncidentReportData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [liveEventCount, setLiveEventCount] = useState<number>(0);

  const fetchAllData = useCallback(async () => {
    try {
      const [hData, mData, pData, aData, iData] = await Promise.all([
        api.getHealth(),
        api.getMetrics(24),
        api.getPrompts({ limit: 25 }),
        api.getAlerts(),
        api.getIncidents(),
      ]);
      setHealth(hData);
      setMetrics(mData);
      setRecentRequests(pData);
      setAlerts(aData);
      setIncidents(iData);
    } catch (err) {
      console.error('Error fetching live telemetry:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
    wsClient.connect();

    const unsubscribe = wsClient.subscribe((msg) => {
      if (msg.type === 'NEW_REQUEST') {
        setLiveEventCount((c) => c + 1);
        setRecentRequests((prev) => [msg.data, ...prev.slice(0, 24)]);
        // Periodically refresh aggregated metrics & health
        api.getHealth().then(setHealth).catch(console.error);
        api.getMetrics().then(setMetrics).catch(console.error);
      } else if (msg.type === 'ALERT_TRIGGERED') {
        api.getAlerts().then(setAlerts).catch(console.error);
        api.getIncidents().then(setIncidents).catch(console.error);
        api.getHealth().then(setHealth).catch(console.error);
      }
    });

    // Auto-refresh poll every 10 seconds as safety net
    const interval = setInterval(fetchAllData, 10000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [fetchAllData]);

  return {
    health,
    metrics,
    recentRequests,
    alerts,
    incidents,
    loading,
    liveEventCount,
    refresh: fetchAllData,
  };
}
