export type ServiceStatus = 'OPERATIONAL' | 'DEGRADED' | 'OUTAGE' | 'MAINTENANCE';

export interface ServiceHealthItem {
  id: string;
  name: string;
  category: 'CI/CD' | 'Orchestration' | 'Registry' | 'Observability' | 'Storage';
  status: ServiceStatus;
  version?: string;
  latencyMs: number;
  uptimePercentage: number;
  message?: string;
}

export interface PlatformHealth {
  overallStatus: ServiceStatus;
  lastChecked: string;
  services: ServiceHealthItem[];
  cluster: {
    name: string;
    kubernetesVersion: string;
    nodesTotal: number;
    nodesReady: number;
    podsTotal: number;
    podsRunning: number;
  };
}
