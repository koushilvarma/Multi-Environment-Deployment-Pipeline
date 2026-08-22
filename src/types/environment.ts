export interface Environment {
  id: 'development' | 'staging' | 'production';
  name: string;
  slug: string;
  description: string;
  cluster: string;
  region: string;
  namespace: string;
  activeDeploymentsCount: number;
  totalProjectsCount: number;
  health: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  cpuUtilizationPercentage: number;
  memoryUtilizationPercentage: number;
  nodesCount: number;
  ingressUrl: string;
}
