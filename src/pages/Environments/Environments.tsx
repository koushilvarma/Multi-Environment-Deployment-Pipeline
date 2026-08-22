import React from 'react';
import { useQuery } from '@tanstack/react-query';
import * as environmentsApi from '../../api/environments';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { 
  Server, 
  ExternalLink, 
  Layers, 
  Cpu, 
  HardDrive, 
  ShieldCheck, 
  Network, 
  Globe 
} from 'lucide-react';
import { cn } from '../../utils/cn';

export function Environments() {
  const { data: environments = [], isLoading } = useQuery({
    queryKey: ['environments'],
    queryFn: environmentsApi.getEnvironments,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kubernetes Environments"
        description="Isolated clusters, namespaces, and ingress endpoints powering your automated deployments."
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Environments' },
        ]}
      />

      {/* Environments Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {environments.map((env) => {
          const isProd = env.id === 'production';

          return (
            <Card
              key={env.id}
              className={cn(
                'flex flex-col justify-between transition-all hover:shadow-md',
                isProd ? 'border-brand-500/50 bg-gradient-to-b from-brand-500/5 to-card' : 'border-border/80'
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cn(
                        'p-2 rounded-lg',
                        isProd ? 'bg-brand-500/20 text-brand-500' : 'bg-muted text-foreground'
                      )}
                    >
                      <Server className="h-4 w-4" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-bold flex items-center gap-2">
                        {env.name}
                        {isProd && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-brand-500/20 text-brand-500 font-bold">
                            High Availability
                          </span>
                        )}
                      </CardTitle>
                      <CardDescription className="text-xs">{env.cluster}</CardDescription>
                    </div>
                  </div>

                  <StatusBadge status={env.health} size="sm" />
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-1">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {env.description}
                </p>

                {/* Resource Usage Gauges */}
                <div className="space-y-2.5 pt-2 border-t border-border/50">
                  <div>
                    <div className="flex justify-between text-[11px] font-mono mb-1">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Cpu className="h-3 w-3" /> CPU Utilization
                      </span>
                      <span className="font-bold text-foreground">{env.cpuUtilizationPercentage}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          env.cpuUtilizationPercentage > 80 ? 'bg-amber-500' : 'bg-brand-500'
                        )}
                        style={{ width: `${env.cpuUtilizationPercentage}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-mono mb-1">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <HardDrive className="h-3 w-3" /> Memory Utilization
                      </span>
                      <span className="font-bold text-foreground">{env.memoryUtilizationPercentage}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          env.memoryUtilizationPercentage > 80 ? 'bg-amber-500' : 'bg-emerald-500'
                        )}
                        style={{ width: `${env.memoryUtilizationPercentage}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Cluster Metadata Details */}
                <div className="p-3 rounded-lg border border-border/60 bg-muted/20 space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Namespace:</span>
                    <span className="font-semibold text-foreground">{env.namespace}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Worker Nodes:</span>
                    <span className="text-foreground">{env.nodesCount} Nodes (AWS EKS)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Active Deployments:</span>
                    <span className="font-bold text-brand-500">{env.activeDeploymentsCount} apps</span>
                  </div>
                </div>

                {/* Ingress Gateway Link */}
                <div className="pt-2 border-t border-border/50 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Globe className="h-3.5 w-3.5 text-brand-500" /> Gateway Ingress
                  </span>
                  <a
                    href={env.ingressUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-brand-500 hover:underline inline-flex items-center gap-1 text-[11px]"
                  >
                    {env.ingressUrl.replace('https://', '')} <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* High-level Infrastructure Topology Card (Section 41) */}
      <Card className="border-border/80">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Network className="h-4 w-4 text-brand-500" />
                Infrastructure Architecture Topology
              </CardTitle>
              <CardDescription className="text-xs">
                Managed cloud infrastructure provisioned via Terraform & Kubernetes Operator
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <ShieldCheck className="h-3.5 w-3.5" />
              Infrastructure Healthy
            </span>
          </div>
        </CardHeader>

        <CardContent>
          <div className="p-4 rounded-xl border border-border/60 bg-muted/20 font-mono text-xs text-foreground space-y-1 overflow-x-auto leading-relaxed">
            <p className="text-muted-foreground font-bold">AWS Multi-AZ Cloud VPC (us-east-1)</p>
            <p className="text-foreground pl-4">│</p>
            <p className="text-foreground pl-4">└── EKS Managed Control Plane (v1.29.3-eks)</p>
            <p className="text-foreground pl-8">│</p>
            <p className="text-foreground pl-8">├── EC2 AutoScaling Node Group (6 m5.xlarge instances)</p>
            <p className="text-foreground pl-8">├── CoreDNS & AWS VPC CNI Plugin</p>
            <p className="text-foreground pl-8">├── NGINX Ingress Controller & Cert-Manager (Let's Encrypt TLS)</p>
            <p className="text-foreground pl-8">└── Prometheus Node Exporter & Fluentbit Log DaemonSet</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
