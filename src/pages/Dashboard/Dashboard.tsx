import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import * as deploymentsApi from '../../api/deployments';
import * as projectsApi from '../../api/projects';
import * as systemApi from '../../api/system';
import { MetricCard } from '../../components/monitoring/MetricCard';
import { ServiceHealthCard } from '../../components/dashboard/ServiceHealthCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { RollbackModal } from '../../components/deployments/RollbackModal';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { 
  Rocket, 
  FolderGit2, 
  Layers, 
  Activity, 
  ExternalLink, 
  RotateCcw, 
  Eye, 
  Play, 
  GitBranch, 
  CheckCircle2, 
  ArrowUpRight 
} from 'lucide-react';
import { formatTimeAgo, formatDuration } from '../../utils/cn';
import { Deployment } from '../../types';

export function Dashboard() {
  const { user } = useAuth();
  const { toast } = useNotifications();
  const navigate = useNavigate();

  const [rollbackTarget, setRollbackTarget] = useState<Deployment | null>(null);

  const { data: deployments = [], isLoading: isDepsLoading } = useQuery({
    queryKey: ['deployments'],
    queryFn: deploymentsApi.getDeployments,
    refetchInterval: 3000, // keep dashboard updated
  });

  const { data: projects = [], isLoading: isProjectsLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: projectsApi.getProjects,
  });

  const { data: health, isLoading: isHealthLoading } = useQuery({
    queryKey: ['systemHealth'],
    queryFn: systemApi.getPlatformHealth,
  });

  const activeDeploymentsCount = deployments.filter(
    (d) => d.status === 'RUNNING' || d.status === 'DEPLOYING' || d.status === 'BUILDING'
  ).length;

  const runningAppsCount = projects.filter((p) => p.status === 'RUNNING').length;
  const failedDeploymentsCount = deployments.filter((d) => d.status === 'FAILED').length;

  const handleRedeploy = async (dep: Deployment) => {
    try {
      toast({
        title: 'Redeploying application...',
        message: `Triggering fresh pipeline rollout for ${dep.projectName}`,
        type: 'info',
      });
      const result = await deploymentsApi.redeploy(dep.id);
      navigate(`/deployments/${result.deploymentId}`);
    } catch (err: any) {
      toast({
        title: 'Redeploy failed',
        message: err.message,
        type: 'error',
      });
    }
  };

  const handleConfirmRollback = async (depId: string) => {
    const result = await deploymentsApi.rollback(depId);
    toast({
      title: 'Rollback initiated',
      message: `Reverting to previous stable commit for deployment ${result.deploymentId}`,
      type: 'success',
    });
    navigate(`/deployments/${result.deploymentId}`);
  };

  const recentDeployments = deployments.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Deploy CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/60">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Good evening, {user?.name?.split(' ')[0] || 'Koushil'}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Deploy, monitor and manage your automated Kubernetes applications.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/deploy">
            <Button
              variant="brand"
              size="md"
              leftIcon={<Rocket className="h-4 w-4" />}
              className="font-semibold shadow-md"
            >
              + New Deployment
            </Button>
          </Link>
        </div>
      </div>

      {/* Main KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Projects"
          value={projects.length || 4}
          unit="apps"
          trend={15.2}
          trendLabel="+3 this month"
          icon={<FolderGit2 className="h-4 w-4 text-brand-500" />}
        />
        <MetricCard
          title="Active Deployments"
          value={activeDeploymentsCount || 3}
          unit="rollouts"
          description="3 healthy, 0 pending"
          icon={<Layers className="h-4 w-4 text-blue-500" />}
        />
        <MetricCard
          title="Running Applications"
          value={runningAppsCount || 3}
          unit="live"
          description="1 degraded, 0 crash loops"
          icon={<Activity className="h-4 w-4 text-emerald-500" />}
        />
        <MetricCard
          title="Deployment Success Rate"
          value="96.4%"
          trend={2.1}
          trendLabel="+2.1% this week"
          icon={<CheckCircle2 className="h-4 w-4 text-purple-500" />}
        />
      </div>

      {/* 2-Column Section: Recent Deployments Table (Left) + System Health Card (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Deployments (Takes 2 columns) */}
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-sm font-bold">Recent Deployments</CardTitle>
              <CardDescription className="text-xs">
                Real-time delivery status across environments
              </CardDescription>
            </div>
            <Link
              to="/deployments"
              className="text-xs text-brand-500 hover:text-brand-400 font-medium inline-flex items-center gap-1"
            >
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </CardHeader>

          <CardContent className="flex-1 p-0 overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-y border-border/80 bg-muted/30 text-muted-foreground uppercase text-[10px] tracking-wider font-semibold">
                  <th className="py-2.5 px-4">Application</th>
                  <th className="py-2.5 px-3">Environment</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 hidden sm:table-cell">Duration</th>
                  <th className="py-2.5 px-3 hidden md:table-cell">Deployed</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {recentDeployments.map((dep) => (
                  <tr key={dep.id} className="hover:bg-accent/40 transition-colors group">
                    <td className="py-3 px-4 font-medium">
                      <Link
                        to={`/deployments/${dep.id}`}
                        className="text-foreground hover:text-brand-500 font-semibold block transition-colors"
                      >
                        {dep.projectName}
                      </Link>
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mt-0.5">
                        <GitBranch className="h-3 w-3 shrink-0" />
                        <span className="font-mono">{dep.branch}</span>
                        <span>•</span>
                        <span className="font-mono">{dep.commitHash.substring(0, 7)}</span>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-muted text-foreground border border-border/60">
                        {dep.environment}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <StatusBadge status={dep.status} size="sm" />
                    </td>

                    <td className="py-3 px-3 text-muted-foreground font-mono text-[11px] hidden sm:table-cell">
                      {formatDuration(dep.durationSeconds || 45)}
                    </td>

                    <td className="py-3 px-3 text-muted-foreground text-[11px] hidden md:table-cell">
                      {formatTimeAgo(dep.startedAt)}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-90 group-hover:opacity-100">
                        <Link
                          to={`/deployments/${dep.id}`}
                          className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                          title="View Deployment Details & Logs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>

                        {dep.applicationUrl && dep.status === 'RUNNING' && (
                          <a
                            href={dep.applicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-md hover:bg-muted text-emerald-500 hover:text-emerald-400"
                            title="Open Live Application"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}

                        <button
                          onClick={() => handleRedeploy(dep)}
                          className="p-1.5 rounded-md hover:bg-muted text-blue-500 hover:text-blue-400"
                          title="Redeploy"
                        >
                          <Play className="h-3.5 w-3.5" />
                        </button>

                        <button
                          onClick={() => setRollbackTarget(dep)}
                          className="p-1.5 rounded-md hover:bg-muted text-amber-500 hover:text-amber-400"
                          title="Rollback to this version"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Platform Health Telemetry (Right Column) */}
        <div className="lg:col-span-1">
          <ServiceHealthCard health={health || null} isLoading={isHealthLoading} />
        </div>
      </div>

      {/* Rollback Modal */}
      <RollbackModal
        isOpen={!!rollbackTarget}
        onClose={() => setRollbackTarget(null)}
        deployment={rollbackTarget}
        onConfirmRollback={handleConfirmRollback}
      />
    </div>
  );
}
