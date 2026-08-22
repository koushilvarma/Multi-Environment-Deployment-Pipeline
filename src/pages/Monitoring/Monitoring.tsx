import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import * as monitoringApi from '../../api/monitoring';
import { PageHeader } from '../../components/ui/PageHeader';
import { MetricCard } from '../../components/monitoring/MetricCard';
import { MetricChartCard } from '../../components/monitoring/MetricsCharts';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { TimeRange } from '../../types';
import { 
  Activity, 
  Cpu, 
  HardDrive, 
  Zap, 
  Clock, 
  AlertOctagon, 
  ExternalLink, 
  RefreshCw, 
  CheckCircle2,
  Server
} from 'lucide-react';
import { cn } from '../../utils/cn';

export function Monitoring() {
  const [timeRange, setTimeRange] = useState<TimeRange>('1h');
  const grafanaUrl = import.meta.env.VITE_GRAFANA_URL || 'http://localhost:3001';

  const { data: metrics, isLoading, refetch } = useQuery({
    queryKey: ['monitoringMetrics', timeRange],
    queryFn: () => monitoringApi.getProjectMetrics(undefined, timeRange),
    refetchInterval: 5000,
  });

  const timeRanges: Array<{ label: string; value: TimeRange }> = [
    { label: 'Last 15m', value: '15m' },
    { label: 'Last 1h', value: '1h' },
    { label: 'Last 6h', value: '6h' },
    { label: 'Last 24h', value: '24h' },
    { label: 'Last 7d', value: '7d' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cluster Observability & Metrics"
        description="Prometheus time-series telemetry and real-time pod health monitors."
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Monitoring' },
        ]}
        actions={
          <div className="flex items-center gap-2.5">
            {/* Grafana Integration Deep-link */}
            <a
              href={grafanaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-semibold text-xs shadow-sm transition-all"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open Grafana Dashboard</span>
            </a>

            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Refresh
            </Button>
          </div>
        }
      />

      {/* Time Range Selector Bar */}
      <div className="flex items-center justify-between gap-4 p-2 rounded-xl bg-card border border-border/80 shadow-sm flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-muted-foreground px-2">Time Window:</span>
          {timeRanges.map((tr) => (
            <button
              key={tr.value}
              type="button"
              onClick={() => setTimeRange(tr.value)}
              className={cn(
                'px-3 py-1 text-xs font-semibold rounded-lg transition-all',
                timeRange === tr.value
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              )}
            >
              {tr.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground px-2 font-mono">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Prometheus Scrape Interval: 15s</span>
        </div>
      </div>

      {/* Top KPI Cards */}
      {metrics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 animate-fade-in">
          <MetricCard
            title="CPU Utilization"
            value={metrics.cpuUsage.currentPercentage}
            unit="%"
            trend={metrics.cpuUsage.trend}
            trendLabel="vs last window"
            icon={<Cpu className="h-4 w-4 text-blue-500" />}
          />
          <MetricCard
            title="Memory Allocated"
            value={metrics.memoryUsage.currentPercentage}
            unit="%"
            description="3.8 GB / 8.0 GB"
            icon={<HardDrive className="h-4 w-4 text-emerald-500" />}
          />
          <MetricCard
            title="Request Throughput"
            value={metrics.requestRate.currentRps}
            unit="RPS"
            trend={metrics.requestRate.trend}
            trendLabel="requests/sec"
            icon={<Zap className="h-4 w-4 text-purple-500" />}
          />
          <MetricCard
            title="P95 Latency"
            value={metrics.responseLatency.p95Ms}
            unit="ms"
            description="p50: 34ms • p99: 98ms"
            icon={<Clock className="h-4 w-4 text-amber-500" />}
          />
          <MetricCard
            title="Error Rate"
            value={metrics.errorRate.percentage}
            unit="%"
            trend={metrics.errorRate.trend}
            trendLabel="HTTP 5xx"
            icon={<AlertOctagon className="h-4 w-4 text-rose-500" />}
          />
        </div>
      )}

      {/* Prometheus Telemetry Charts Grid */}
      {metrics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
          <MetricChartCard
            title="CPU Usage (% Total Capacity)"
            description="Worker node group aggregated CPU core consumption"
            data={metrics.cpuUsage.series}
            unit="%"
            color="#3b82f6"
            valueFormatter={(val) => `${val}%`}
          />

          <MetricChartCard
            title="Memory Usage (% RAM)"
            description="Container resident set memory consumption across pods"
            data={metrics.memoryUsage.series}
            unit="%"
            color="#10b981"
            valueFormatter={(val) => `${val}%`}
          />

          <MetricChartCard
            title="Request Rate (Requests per second)"
            description="Ingress traffic throughput routed to active pods"
            data={metrics.requestRate.series}
            unit=" rps"
            color="#8b5cf6"
            valueFormatter={(val) => `${val} rps`}
          />

          <MetricChartCard
            title="Response Latency (ms)"
            description="P50 round-trip HTTP response latency"
            data={metrics.responseLatency.series}
            unit=" ms"
            color="#f59e0b"
            type="line"
            valueFormatter={(val) => `${val}ms`}
          />
        </div>
      )}

      {/* Live Pods Health Status Grid */}
      {metrics && (
        <Card className="border-border/80">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Server className="h-4 w-4 text-brand-500" />
                  Kubernetes Pods Health Matrix
                </CardTitle>
                <CardDescription className="text-xs">
                  Active pods scheduled across cluster nodes with container readiness
                </CardDescription>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                {metrics.podHealth.ready}/{metrics.podHealth.total} Pods Ready
              </span>
            </div>
          </CardHeader>

          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/80 bg-muted/30 text-muted-foreground uppercase text-[10px] tracking-wider font-semibold">
                    <th className="py-2.5 px-4">Pod Name</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Restarts</th>
                    <th className="py-2.5 px-3">Age</th>
                    <th className="py-2.5 px-3">CPU Usage</th>
                    <th className="py-2.5 px-3">Memory Usage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50 font-mono">
                  {metrics.podHealth.pods.map((pod) => (
                    <tr key={pod.name} className="hover:bg-accent/40 transition-colors">
                      <td className="py-3 px-4 font-semibold text-foreground">{pod.name}</td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                          <CheckCircle2 className="h-3 w-3" />
                          {pod.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-muted-foreground">{pod.restarts}</td>
                      <td className="py-3 px-3 text-muted-foreground">{pod.age}</td>
                      <td className="py-3 px-3 text-foreground">{pod.cpu}</td>
                      <td className="py-3 px-3 text-foreground">{pod.memory}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
