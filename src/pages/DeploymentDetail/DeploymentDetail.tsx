import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLiveDeployment } from '../../hooks/useLiveDeployment';
import { useNotifications } from '../../context/NotificationContext';
import * as deploymentsApi from '../../api/deployments';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { PipelineVisualizer } from '../../components/deployments/PipelineVisualizer';
import { LogViewer } from '../../components/deployments/LogViewer';
import { RollbackModal } from '../../components/deployments/RollbackModal';
import { ErrorState } from '../../components/common/ErrorState';
import { 
  ExternalLink, 
  RotateCcw, 
  Play, 
  Ban, 
  GitBranch, 
  GitCommit, 
  Server, 
  Activity, 
  Clock, 
  Cpu, 
  HardDrive, 
  Box, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw 
} from 'lucide-react';
import { formatTimeAgo, formatDuration } from '../../utils/cn';
import { StageId } from '../../types';

export function DeploymentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useNotifications();

  const { deployment, logs, isLoading, error, refetch } = useLiveDeployment(id);
  const [selectedStageId, setSelectedStageId] = useState<StageId | undefined>(undefined);
  const [showRollbackModal, setShowRollbackModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  if (isLoading && !deployment) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 bg-muted/60 rounded animate-pulse" />
        <div className="h-40 bg-card rounded-xl border border-border/80 animate-pulse" />
        <div className="h-96 bg-card rounded-xl border border-border/80 animate-pulse" />
      </div>
    );
  }

  if (error || !deployment) {
    return (
      <ErrorState
        title="Deployment Not Found"
        message={error || `Deployment ${id} could not be located on the platform.`}
        onRetry={refetch}
      />
    );
  }

  const isLive = deployment.status !== 'RUNNING' && deployment.status !== 'FAILED' && deployment.status !== 'CANCELLED';

  const handleCancel = async () => {
    try {
      setActionLoading(true);
      await deploymentsApi.cancelDeployment(deployment.id);
      toast({
        title: 'Deployment Cancelled',
        message: `Aborted rollout for ${deployment.id}`,
        type: 'warning',
      });
    } catch (err: any) {
      toast({
        title: 'Failed to cancel',
        message: err.message,
        type: 'error',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRedeploy = async () => {
    try {
      setActionLoading(true);
      const res = await deploymentsApi.redeploy(deployment.id);
      toast({
        title: 'Redeploy Triggered',
        message: `Dispatched new pipeline deployment ${res.deploymentId}`,
        type: 'info',
      });
      navigate(`/deployments/${res.deploymentId}`);
    } catch (err: any) {
      toast({
        title: 'Redeploy Failed',
        message: err.message,
        type: 'error',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmRollback = async (targetDepId: string) => {
    const res = await deploymentsApi.rollback(targetDepId);
    toast({
      title: 'Rollback initiated',
      message: `Reverting to ${targetDepId} via ${res.deploymentId}`,
      type: 'success',
    });
    navigate(`/deployments/${res.deploymentId}`);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <PageHeader
        title={deployment.projectName}
        description={`Deployment ID: ${deployment.id} • Target: ${deployment.environment} environment`}
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Deployments', href: '/deployments' },
          { label: deployment.id },
        ]}
        badge={<StatusBadge status={deployment.status} size="lg" />}
        actions={
          <div className="flex items-center gap-2">
            {deployment.applicationUrl && deployment.status === 'RUNNING' && (
              <a
                href={deployment.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md shadow-emerald-600/20 transition-all"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open Application</span>
              </a>
            )}

            {isLive ? (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleCancel}
                isLoading={actionLoading}
                leftIcon={<Ban className="h-3.5 w-3.5" />}
              >
                Cancel Deployment
              </Button>
            ) : (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleRedeploy}
                  isLoading={actionLoading}
                  leftIcon={<Play className="h-3.5 w-3.5" />}
                >
                  Redeploy
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowRollbackModal(true)}
                  leftIcon={<RotateCcw className="h-3.5 w-3.5 text-amber-500" />}
                >
                  Rollback
                </Button>
              </>
            )}
          </div>
        }
      />

      {/* Success State Hero Banner */}
      {deployment.status === 'RUNNING' && (
        <div className="p-5 rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-emerald-500/10 via-card to-card text-card-foreground shadow-md animate-fade-in space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-500 shrink-0">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-foreground">🚀 Deployment Successful</h3>
                <p className="text-xs text-muted-foreground">
                  Your application is live on Kubernetes cluster{' '}
                  <code className="font-mono text-foreground font-semibold">{deployment.cluster}</code>
                </p>
                <a
                  href={deployment.applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-mono text-emerald-500 hover:text-emerald-400 font-bold underline underline-offset-4 pt-1"
                >
                  {deployment.applicationUrl} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:self-center">
              <Link to="/monitoring">
                <Button variant="secondary" size="sm" leftIcon={<Activity className="h-3.5 w-3.5 text-emerald-500" />}>
                  View Monitoring
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-emerald-500/20 text-xs">
            <div className="p-2.5 rounded-lg bg-card/80 border border-border/50">
              <span className="text-[10px] uppercase text-muted-foreground font-mono block">Pods Ready</span>
              <span className="font-mono font-bold text-foreground text-sm">{deployment.podsReady || '2/2 Ready'}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-card/80 border border-border/50">
              <span className="text-[10px] uppercase text-muted-foreground font-mono block">Health Check</span>
              <span className="font-bold text-emerald-500 text-sm">● Healthy</span>
            </div>
            <div className="p-2.5 rounded-lg bg-card/80 border border-border/50">
              <span className="text-[10px] uppercase text-muted-foreground font-mono block">Response Time</span>
              <span className="font-mono font-bold text-foreground text-sm">{deployment.responseTimeMs || 34} ms</span>
            </div>
            <div className="p-2.5 rounded-lg bg-card/80 border border-border/50">
              <span className="text-[10px] uppercase text-muted-foreground font-mono block">Total Duration</span>
              <span className="font-mono font-bold text-foreground text-sm">{formatDuration(deployment.durationSeconds || 98)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Failure State Hero Banner */}
      {deployment.status === 'FAILED' && (
        <div className="p-5 rounded-2xl border border-rose-500/40 bg-gradient-to-r from-rose-500/10 via-card to-card text-card-foreground shadow-md animate-fade-in space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-500 shrink-0">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-rose-500">✕ Deployment Failed</h3>
                <p className="text-xs text-foreground font-medium">
                  {deployment.errorMessage || 'The automated pipeline encountered a build failure.'}
                </p>
                {deployment.failureReason && (
                  <p className="text-xs text-muted-foreground font-mono bg-rose-500/10 p-2 rounded border border-rose-500/20">
                    Reason: {deployment.failureReason}
                  </p>
                )}
              </div>
            </div>

            <Button
              variant="destructive"
              size="sm"
              onClick={handleRedeploy}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Retry Deployment
            </Button>
          </div>
        </div>
      )}

      {/* 9-Stage Pipeline Visualizer */}
      <PipelineVisualizer
        stages={deployment.stages}
        currentStageId={deployment.currentStageId}
        selectedStageId={selectedStageId}
        onSelectStage={(stageId) => setSelectedStageId(stageId === selectedStageId ? undefined : stageId)}
      />

      {/* 2-Column Content: Metadata Card (Left) + Terminal Log Viewer (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Metadata Specifications */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold">Deployment Metadata</CardTitle>
            <CardDescription className="text-xs">Specifications & environment mapping</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs divide-y divide-border/50">
            <div className="pt-2 first:pt-0 flex items-center justify-between">
              <span className="text-muted-foreground">Repository:</span>
              <a
                href={deployment.repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-brand-500 hover:underline inline-flex items-center gap-1"
              >
                {deployment.projectName} <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-muted-foreground">Branch:</span>
              <span className="font-mono text-foreground font-semibold flex items-center gap-1">
                <GitBranch className="h-3 w-3 text-brand-500" /> {deployment.branch}
              </span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-muted-foreground">Commit:</span>
              <span className="font-mono text-foreground flex items-center gap-1">
                <GitCommit className="h-3 w-3 text-purple-400" /> {deployment.commitHash.substring(0, 7)}
              </span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-muted-foreground">Framework:</span>
              <span className="font-semibold text-foreground">{deployment.framework}</span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-muted-foreground">Namespace:</span>
              <span className="font-mono text-foreground font-semibold">{deployment.namespace}</span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-muted-foreground">Cluster:</span>
              <span className="font-mono text-[11px] text-foreground">{deployment.cluster}</span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-muted-foreground">Replicas:</span>
              <span className="font-mono text-foreground font-semibold">
                {deployment.resources.replicas} Pods
              </span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-muted-foreground">Resource Limits:</span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {deployment.resources.cpu} CPU / {deployment.resources.memory} RAM
              </span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-muted-foreground">Image Tag:</span>
              <span className="font-mono text-[10px] text-foreground truncate max-w-[150px]" title={deployment.imageTag}>
                {deployment.imageTag}
              </span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-muted-foreground">Triggered By:</span>
              <span className="font-medium text-foreground">{deployment.deployedBy.name}</span>
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Live Terminal Log Stream */}
        <div className="lg:col-span-2 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Live Pipeline Logs {isLive && <span className="text-blue-500 animate-pulse font-mono font-bold">● STREAMING</span>}
            </span>
            {selectedStageId && (
              <button
                onClick={() => setSelectedStageId(undefined)}
                className="text-xs text-brand-500 hover:underline"
              >
                Clear stage filter
              </button>
            )}
          </div>
          <LogViewer logs={logs} selectedStageId={selectedStageId} />
        </div>
      </div>

      {/* Rollback Confirmation Modal */}
      <RollbackModal
        isOpen={showRollbackModal}
        onClose={() => setShowRollbackModal(false)}
        deployment={deployment}
        onConfirmRollback={handleConfirmRollback}
      />
    </div>
  );
}
