export type DeploymentStatus =
  | 'QUEUED'
  | 'VALIDATING'
  | 'BUILDING'
  | 'TESTING'
  | 'DOCKER_BUILD'
  | 'PUSHING'
  | 'DEPLOYING'
  | 'HEALTH_CHECK'
  | 'RUNNING'
  | 'FAILED'
  | 'CANCELLED';

export type StageId =
  | 'repository'
  | 'validation'
  | 'build'
  | 'tests'
  | 'docker_image'
  | 'registry_push'
  | 'helm_deployment'
  | 'kubernetes'
  | 'health_check';

export type StageStatus = 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED' | 'SKIPPED';

export interface PipelineStage {
  id: StageId;
  name: string;
  description: string;
  status: StageStatus;
  startedAt?: string;
  completedAt?: string;
  durationSeconds?: number;
  logs?: string[];
  error?: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  stageId?: StageId;
  level: 'info' | 'stdout' | 'stderr' | 'warn' | 'success';
  message: string;
}

export interface DeploymentResources {
  cpu: string;
  memory: string;
  replicas: number;
  containerPort: number;
  autoScaling?: {
    enabled: boolean;
    minReplicas: number;
    maxReplicas: number;
    targetCPUPercentage: number;
  };
}

export interface Deployment {
  id: string;
  projectId: string;
  projectName: string;
  repositoryUrl: string;
  branch: string;
  commitHash: string;
  commitMessage: string;
  environment: 'development' | 'staging' | 'production';
  status: DeploymentStatus;
  applicationUrl?: string;
  framework: string;
  runtimeVersion?: string;
  namespace: string;
  cluster: string;
  imageTag: string;
  resources: DeploymentResources;
  stages: PipelineStage[];
  currentStageId?: StageId;
  durationSeconds: number;
  startedAt: string;
  completedAt?: string;
  deployedBy: {
    name: string;
    email: string;
    avatarUrl?: string;
  };
  podsReady?: string; // e.g. "2/2"
  healthStatus?: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY' | 'UNKNOWN';
  responseTimeMs?: number;
  errorMessage?: string;
  failureReason?: string;
  rollbackVersionId?: string;
}

export interface CreateDeploymentRequest {
  repositoryUrl: string;
  branch: string;
  environment: 'development' | 'staging' | 'production';
  replicas: number;
  containerPort: number;
  resources: {
    cpu: string;
    memory: string;
  };
  autoScaling?: {
    enabled: boolean;
    minReplicas: number;
    maxReplicas: number;
    targetCPUPercentage: number;
  };
}
