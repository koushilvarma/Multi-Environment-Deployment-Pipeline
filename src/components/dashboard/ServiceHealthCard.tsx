import React from 'react';
import { PlatformHealth, ServiceHealthItem } from '../../types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { CheckCircle2, AlertTriangle, XCircle, Activity, Server } from 'lucide-react';
import { cn } from '../../utils/cn';

interface ServiceHealthCardProps {
  health: PlatformHealth | null;
  isLoading?: boolean;
}

export function ServiceHealthCard({ health, isLoading }: ServiceHealthCardProps) {
  if (isLoading || !health) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Platform Health</CardTitle>
          <CardDescription>Core infrastructure telemetry</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-8 rounded bg-muted/40 animate-pulse" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const getStatusDot = (status: ServiceHealthItem['status']) => {
    switch (status) {
      case 'OPERATIONAL':
        return <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />;
      case 'DEGRADED':
        return <span className="h-2 w-2 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50" />;
      case 'OUTAGE':
        return <span className="h-2 w-2 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50" />;
      default:
        return <span className="h-2 w-2 rounded-full bg-slate-500" />;
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-500" />
              Platform Infrastructure Health
            </CardTitle>
            <CardDescription className="text-xs">
              EKS cluster, Jenkins, Docker Registry, Prometheus
            </CardDescription>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            All Systems Operational
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-1">
        <div className="divide-y divide-border/50 text-xs">
          {health.services.map((svc) => (
            <div key={svc.id} className="py-2.5 flex items-center justify-between first:pt-0 last:pb-0">
              <div className="flex items-center gap-2.5 min-w-0">
                {getStatusDot(svc.status)}
                <div>
                  <span className="font-semibold text-foreground block truncate">{svc.name}</span>
                  <span className="text-[10px] text-muted-foreground">{svc.category} • {svc.message}</span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[11px] font-mono text-emerald-500 font-medium block">
                  {svc.uptimePercentage}%
                </span>
                <span className="text-[10px] text-muted-foreground font-mono">
                  {svc.latencyMs}ms
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 mt-2 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground bg-muted/20 p-2.5 rounded-lg font-mono">
          <div className="flex items-center gap-1.5">
            <Server className="h-3.5 w-3.5 text-brand-500" />
            <span>Cluster: {health.cluster.name}</span>
          </div>
          <span>Nodes: {health.cluster.nodesReady}/{health.cluster.nodesTotal} Ready</span>
        </div>
      </CardContent>
    </Card>
  );
}
