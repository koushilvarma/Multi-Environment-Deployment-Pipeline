import React from 'react';
import { useQuery } from '@tanstack/react-query';
import * as activityApi from '../../api/activity';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { 
  History, 
  Rocket, 
  RotateCcw, 
  Server, 
  Github, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle 
} from 'lucide-react';
import { formatTimeAgo } from '../../utils/cn';
import { AuditEvent } from '../../types';

export function Activity() {
  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['activity'],
    queryFn: activityApi.getActivity,
  });

  const getEventIcon = (type: AuditEvent['type']) => {
    switch (type) {
      case 'deployment':
        return <Rocket className="h-4 w-4 text-brand-500" />;
      case 'rollback':
        return <RotateCcw className="h-4 w-4 text-amber-500" />;
      case 'cluster':
        return <Server className="h-4 w-4 text-emerald-500" />;
      case 'github':
        return <Github className="h-4 w-4 text-purple-500" />;
      case 'security':
        return <ShieldCheck className="h-4 w-4 text-blue-500" />;
      default:
        return <History className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: AuditEvent['status']) => {
    switch (status) {
      case 'SUCCESS':
        return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />;
      case 'FAILED':
        return <XCircle className="h-3.5 w-3.5 text-rose-500" />;
      case 'WARNING':
        return <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />;
      default:
        return <Clock className="h-3.5 w-3.5 text-blue-500" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Activity Audit Log"
        description="Comprehensive audit timeline of all deployment triggers, infrastructure events, and security actions."
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Activity' },
        ]}
      />

      <Card className="border-border/80 shadow-sm p-4 sm:p-6">
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-px before:bg-border">
          {activities.map((event) => (
            <div key={event.id} className="relative flex items-start gap-4 group">
              {/* Dot on line */}
              <div className="absolute -left-6 top-1 h-5 w-5 rounded-full bg-card border-2 border-border group-hover:border-brand-500 flex items-center justify-center transition-colors shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              </div>

              {/* Event Content */}
              <div className="flex-1 p-4 rounded-xl bg-card border border-border/70 hover:border-border transition-all shadow-xs space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-muted/60">
                      {getEventIcon(event.type)}
                    </div>
                    <h4 className="text-xs font-bold text-foreground">{event.title}</h4>
                    {getStatusBadge(event.status)}
                  </div>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {formatTimeAgo(event.timestamp)}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  {event.description}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px] text-muted-foreground font-mono">
                  <span>Actor: {event.actor.name} ({event.actor.email})</span>
                  <span>Resource: {event.resourceName}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
