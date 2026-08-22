import { DeploymentStatus, DeploymentResources } from './deployment';

export interface Project {
  id: string;
  name: string;
  slug: string;
  description: string;
  repositoryUrl: string;
  defaultBranch: string;
  framework: string;
  runtimeVersion: string;
  detectedFiles: string[];
  environment: 'development' | 'staging' | 'production';
  status: DeploymentStatus;
  health: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  applicationUrl?: string;
  lastDeployedAt?: string;
  activeDeploymentId?: string;
  namespace: string;
  defaultResources: DeploymentResources;
  totalDeployments: number;
  createdAt: string;
}

export interface FrameworkDetectionResult {
  detected: boolean;
  framework: string;
  name: string;
  version: string;
  detectedFrom: string;
  defaultPort: number;
  buildCommand: string;
  startCommand: string;
  suggestedCpu: string;
  suggestedMemory: string;
  confidence: number;
}
