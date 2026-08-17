import React, { useState } from 'react';
import { useLiveTelemetry } from './hooks/useLiveTelemetry';
import { Header } from './components/layout/Header';
import { Sidebar, ActiveTab } from './components/layout/Sidebar';
import { OverviewTab } from './components/overview/OverviewTab';
import { TracesTab } from './components/traces/TracesTab';
import { PromptLogsTab } from './components/logs/PromptLogsTab';
import { InfraTab } from './components/infra/InfraTab';
import { ModelComparisonTab } from './components/comparison/ModelComparisonTab';
import { AlertsTab } from './components/alerts/AlertsTab';

export const App: React.FC = () => {
  const {
    health,
    metrics,
    recentRequests,
    alerts,
    incidents,
    liveEventCount,
    refresh,
  } = useLiveTelemetry();

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedTraceId, setSelectedTraceId] = useState<string | null>(null);

  const handleSelectTrace = (traceId: string) => {
    setSelectedTraceId(traceId);
    setActiveTab('traces');
  };

  const activeAlertCount = alerts.filter((a) => a.is_triggered).length;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Top Application Header */}
      <Header
        health={health}
        liveCount={liveEventCount}
        onRefresh={refresh}
        onOpenAlerts={() => setActiveTab('alerts')}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          activeAlertCount={activeAlertCount}
        />

        {/* Dynamic Main Viewport */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'overview' && (
              <OverviewTab
                health={health}
                metrics={metrics}
                requests={recentRequests}
                onSelectTrace={handleSelectTrace}
              />
            )}

            {activeTab === 'traces' && (
              <TracesTab
                initialTraceId={selectedTraceId}
                requests={recentRequests}
              />
            )}

            {activeTab === 'logs' && (
              <PromptLogsTab onSelectTrace={handleSelectTrace} />
            )}

            {activeTab === 'infra' && (
              <InfraTab metrics={metrics} health={health} />
            )}

            {activeTab === 'comparison' && <ModelComparisonTab />}

            {activeTab === 'alerts' && (
              <AlertsTab
                alerts={alerts}
                incidents={incidents}
                onRefresh={refresh}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
