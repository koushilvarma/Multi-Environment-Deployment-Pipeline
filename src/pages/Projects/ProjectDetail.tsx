import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import * as projectsApi from '../../api/projects';
import * as deploymentsApi from '../../api/deployments';
import * as monitoringApi from '../../api/monitoring';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { TabsList, TabTrigger } from '../../components/ui/Tabs';
import { MetricChartCard } from '../../components/monitoring/MetricsCharts';
import { 
  FolderGit2, 
  ExternalLink, 
  GitBranch, 
  Layers, 
  Activity, 
  Settings, 
  Terminal, 
  Rocket, 
  Server, 
  Cpu, 
  HardDrive 
} from 'lucide-react';
import { formatTimeAgo, formatDuration } from '../../utils/cn';

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<'overview' | 'deployments' | 'monitoring' | 'settings'>('overview');

  const { data: project, isLoading: isProjectLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsApi.getProject(id || ''),
    enabled: !!id,
  });

  const { data: deployments = [] } = useQuery({
    queryKey: ['deployments'],
    queryFn: deploymentsApi.getDeployments,
  });

  const { data: metrics } = useQuery({
    queryKey: ['projectMetrics', id],
    queryFn: () => monitoringApi.getProjectMetrics(id, '1h'),
  });

  if (isProjectLoading || !project) {
    return <div className="p-8 text-center text-xs text-muted-foreground animate-pulse">Loading project details...</div>;
  }

  const projectDeployments = deployments.filter((d) => d.projectName === project.name || d.projectId === project.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.name}
        description={project.description}
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Projects', href: '/projects' },
          { label: project.name },
        ]}
        badge={<StatusBadge status={project.status} size="lg" />}
        actions={
          <div className="flex items-center gap-2">
            {project.applicationUrl && (
              <a
                href={project.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs shadow-sm transition-all"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open Live App</span>
              </a>
            )}
            <Link to="/deploy">
              <Button variant="brand" size="sm" leftIcon={<Rocket className="h-3.5 w-3.5" />}>
                Deploy Commit
              </Button>
            </Link>
          </div>
        }
      />

      {/* Tabs */}
      <TabsList>
        <TabTrigger
          active={activeTab === 'overview'}
          onClick={() => setActiveTab('overview')}
          icon={<FolderGit2 className="h-4 w-4" />}
        >
          Overview
        </TabTrigger>
        <TabTrigger
          active={activeTab === 'deployments'}
          onClick={() => setActiveTab('deployments')}
          icon={<Layers className="h-4 w-4" />}
          badge={projectDeployments.length}
        >
          Deployments
        </TabTrigger>
        <TabTrigger
          active={activeTab === 'monitoring'}
          onClick={() => setActiveTab('monitoring')}
          icon={<Activity className="h-4 w-4" />}
        >
          Monitoring
        </TabTrigger>
        <TabTrigger
          active={activeTab === 'settings'}
          onClick={() => setActiveTab('settings')}
          icon={<Settings className="h-4 w-4" />}
        >
          Settings
        </TabTrigger>
      </TabsList>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="text-sm font-bold">Application Overview</CardTitle>
              <CardDescription className="text-xs">
                Kubernetes deployment specifications and runtime environment
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs divide-y divide-border/50">
              <div className="pt-2 first:pt-0 flex items-center justify-between">
                <span className="text-muted-foreground">GitHub Repository:</span>
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-brand-500 hover:underline inline-flex items-center gap-1"
                >
                  {project.repositoryUrl.replace('https://github.com/', '')} <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="pt-2 flex items-center justify-between">
                <span className="text-muted-foreground">Default Branch:</span>
                <span className="font-mono font-semibold text-foreground flex items-center gap-1">
                  <GitBranch className="h-3 w-3 text-brand-500" /> {project.defaultBranch}
                </span>
              </div>
              <div className="pt-2 flex items-center justify-between">
                <span className="text-muted-foreground">Framework & Runtime:</span>
                <span className="font-medium text-foreground">{project.framework} ({project.runtimeVersion})</span>
              </div>
              <div className="pt-2 flex items-center justify-between">
                <span className="text-muted-foreground">Target Kubernetes Namespace:</span>
                <span className="font-mono text-foreground font-semibold">{project.namespace}</span>
              </div>
              <div className="pt-2 flex items-center justify-between">
                <span className="text-muted-foreground">Active Replicas:</span>
                <span className="font-mono font-bold text-foreground">{project.defaultResources.replicas} Pods</span>
              </div>
              <div className="pt-2 flex items-center justify-between">
                <span className="text-muted-foreground">Resource Allocations:</span>
                <span className="font-mono text-muted-foreground">
                  {project.defaultResources.cpu} CPU / {project.defaultResources.memory} RAM
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle className="text-sm font-bold">Cluster Status</CardTitle>
              <CardDescription className="text-xs">Health and readiness probe</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">● Pods Ready</span>
                  <span className="font-mono font-bold">{project.defaultResources.replicas}/{project.defaultResources.replicas}</span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Ingress routing passing HTTP 200 health checks.
                </p>
              </div>

              <div className="p-3 rounded-lg border border-border/60 bg-muted/20 space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Port:</span>
                  <span className="text-foreground">{project.defaultResources.containerPort}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Autoscaling:</span>
                  <span className="text-foreground">{project.defaultResources.autoScaling ? 'HPA Enabled' : 'Disabled'}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 2: Deployments */}
      {activeTab === 'deployments' && (
        <Card className="animate-fade-in overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-border/80 bg-muted/30 text-muted-foreground uppercase text-[10px] tracking-wider font-semibold">
                  <th className="py-3 px-4">Deployment ID</th>
                  <th className="py-3 px-4">Branch / Commit</th>
                  <th className="py-3 px-3">Environment</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Duration</th>
                  <th className="py-3 px-3">Deployed</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {projectDeployments.map((dep) => (
                  <tr key={dep.id} className="hover:bg-accent/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-brand-500">
                      <Link to={`/deployments/${dep.id}`}>{dep.id}</Link>
                    </td>
                    <td className="py-3 px-4 font-mono text-foreground">
                      {dep.branch} • {dep.commitHash.substring(0, 7)}
                    </td>
                    <td className="py-3 px-3 uppercase text-[10px] font-semibold">{dep.environment}</td>
                    <td className="py-3 px-3"><StatusBadge status={dep.status} size="sm" /></td>
                    <td className="py-3 px-3 font-mono text-muted-foreground">{formatDuration(dep.durationSeconds || 45)}</td>
                    <td className="py-3 px-3 text-muted-foreground">{formatTimeAgo(dep.startedAt)}</td>
                    <td className="py-3 px-4 text-right">
                      <Link to={`/deployments/${dep.id}`}>
                        <Button variant="outline" size="sm">View</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 3: Monitoring */}
      {activeTab === 'monitoring' && metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
          <MetricChartCard
            title="CPU Utilization"
            description="Kubernetes container CPU percentage"
            data={metrics.cpuUsage.series}
            unit="%"
            color="#3b82f6"
          />
          <MetricChartCard
            title="Memory Usage"
            description="Resident Set Size (RSS) memory consumption"
            data={metrics.memoryUsage.series}
            unit="%"
            color="#10b981"
          />
        </div>
      )}

      {/* Tab 4: Settings */}
      {activeTab === 'settings' && (
        <Card className="max-w-2xl animate-fade-in">
          <CardHeader>
            <CardTitle className="text-sm font-bold">Project Configuration</CardTitle>
            <CardDescription className="text-xs">Default deployment specs and cluster bindings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground">Default Target Environment</label>
              <input
                type="text"
                disabled
                value={project.environment}
                className="w-full h-9 px-3 text-xs bg-muted/40 border border-input rounded-lg text-muted-foreground uppercase font-mono"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground">Kubernetes Namespace</label>
              <input
                type="text"
                disabled
                value={project.namespace}
                className="w-full h-9 px-3 text-xs bg-muted/40 border border-input rounded-lg text-muted-foreground font-mono"
              />
            </div>
            <Button variant="primary" size="sm">Save Configuration</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
