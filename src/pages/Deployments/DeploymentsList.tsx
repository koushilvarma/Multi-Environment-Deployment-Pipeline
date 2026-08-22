import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import * as deploymentsApi from '../../api/deployments';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { RollbackModal } from '../../components/deployments/RollbackModal';
import { useNotifications } from '../../context/NotificationContext';
import { 
  Rocket, 
  Search, 
  Filter, 
  Eye, 
  Play, 
  RotateCcw, 
  ExternalLink, 
  GitBranch, 
  Calendar,
  Layers
} from 'lucide-react';
import { formatTimeAgo, formatDuration } from '../../utils/cn';
import { Deployment } from '../../types';

export function DeploymentsList() {
  const navigate = useNavigate();
  const { toast } = useNotifications();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [envFilter, setEnvFilter] = useState('ALL');
  const [rollbackTarget, setRollbackTarget] = useState<Deployment | null>(null);

  const { data: deployments = [], isLoading, refetch } = useQuery({
    queryKey: ['deployments'],
    queryFn: deploymentsApi.getDeployments,
    refetchInterval: 3500,
  });

  const filteredDeployments = useMemo(() => {
    return deployments.filter((d) => {
      const matchSearch =
        searchQuery === '' ||
        d.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.branch.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.commitHash.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'RUNNING' && d.status === 'RUNNING') ||
        (statusFilter === 'FAILED' && d.status === 'FAILED') ||
        (statusFilter === 'IN_PROGRESS' && d.status !== 'RUNNING' && d.status !== 'FAILED' && d.status !== 'CANCELLED');

      const matchEnv = envFilter === 'ALL' || d.environment === envFilter;

      return matchSearch && matchStatus && matchEnv;
    });
  }, [deployments, searchQuery, statusFilter, envFilter]);

  const handleRedeploy = async (dep: Deployment) => {
    try {
      toast({
        title: 'Redeploying...',
        message: `Dispatching rollout for ${dep.projectName}`,
        type: 'info',
      });
      const result = await deploymentsApi.redeploy(dep.id);
      navigate(`/deployments/${result.deploymentId}`);
    } catch (err: any) {
      toast({
        title: 'Failed to redeploy',
        message: err.message,
        type: 'error',
      });
    }
  };

  const handleConfirmRollback = async (depId: string) => {
    const result = await deploymentsApi.rollback(depId);
    toast({
      title: 'Rollback initiated',
      message: `Triggered rollback via deployment ${result.deploymentId}`,
      type: 'success',
    });
    navigate(`/deployments/${result.deploymentId}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Deployments Pipeline"
        description="Monitor, redeploy and rollback all automated Kubernetes rollouts."
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Deployments' },
        ]}
        actions={
          <Link to="/deploy">
            <Button variant="brand" size="sm" leftIcon={<Rocket className="h-4 w-4" />}>
              + New Deployment
            </Button>
          </Link>
        }
      />

      {/* Filters Bar */}
      <Card className="p-4 shadow-sm border-border/80">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by app, ID, branch or commit..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-3 text-xs bg-background/60 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-foreground"
            />
          </div>

          {/* Select Filters */}
          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-3 text-xs bg-background/60 border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="RUNNING">Running (Healthy)</option>
              <option value="IN_PROGRESS">In Progress / Pipeline</option>
              <option value="FAILED">Failed</option>
            </select>

            <select
              value={envFilter}
              onChange={(e) => setEnvFilter(e.target.value)}
              className="h-9 px-3 text-xs bg-background/60 border border-input rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
            >
              <option value="ALL">All Environments</option>
              <option value="development">Development</option>
              <option value="staging">Staging</option>
              <option value="production">Production</option>
            </select>

            {(searchQuery || statusFilter !== 'ALL' || envFilter !== 'ALL') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('ALL');
                  setEnvFilter('ALL');
                }}
                className="text-xs text-brand-500"
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Deployments Table */}
      <Card className="overflow-hidden border-border/80 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-border/80 bg-muted/30 text-muted-foreground uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-3 px-4">Deployment ID</th>
                <th className="py-3 px-4">Application</th>
                <th className="py-3 px-3">Environment</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Duration</th>
                <th className="py-3 px-3">Triggered</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {filteredDeployments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-foreground">
                    <Layers className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                    No deployments match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredDeployments.map((dep) => (
                  <tr key={dep.id} className="hover:bg-accent/40 transition-colors group">
                    <td className="py-3.5 px-4 font-mono font-semibold text-foreground">
                      <Link
                        to={`/deployments/${dep.id}`}
                        className="text-brand-500 hover:underline inline-flex items-center gap-1"
                      >
                        {dep.id}
                      </Link>
                    </td>

                    <td className="py-3.5 px-4">
                      <Link
                        to={`/deployments/${dep.id}`}
                        className="text-foreground font-semibold hover:text-brand-500 block"
                      >
                        {dep.projectName}
                      </Link>
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-0.5 font-mono">
                        <GitBranch className="h-3 w-3" />
                        <span>{dep.branch}</span>
                        <span>•</span>
                        <span>{dep.commitHash.substring(0, 7)}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-muted text-foreground border border-border/60">
                        {dep.environment}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <StatusBadge status={dep.status} size="sm" />
                    </td>

                    <td className="py-3.5 px-3 text-muted-foreground font-mono">
                      {formatDuration(dep.durationSeconds || 54)}
                    </td>

                    <td className="py-3.5 px-3 text-muted-foreground">
                      {formatTimeAgo(dep.startedAt)}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 opacity-90 group-hover:opacity-100">
                        <Link
                          to={`/deployments/${dep.id}`}
                          className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                          title="View Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>

                        {dep.applicationUrl && dep.status === 'RUNNING' && (
                          <a
                            href={dep.applicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-md hover:bg-muted text-emerald-500 hover:text-emerald-400"
                            title="Open Application"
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
                          title="Rollback"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Rollback Confirmation Modal */}
      <RollbackModal
        isOpen={!!rollbackTarget}
        onClose={() => setRollbackTarget(null)}
        deployment={rollbackTarget}
        onConfirmRollback={handleConfirmRollback}
      />
    </div>
  );
}
