import { 
  Project, 
  Deployment, 
  PlatformHealth, 
  AuditEvent, 
  NotificationItem, 
  Environment, 
  SystemMetrics,
  TimeRange 
} from '../types';

export const INITIAL_USER = {
  id: 'usr_1001',
  name: 'Koushil Varma',
  email: 'koushil@devdeploy.io',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=128&h=128&fit=crop&crop=faces',
  githubConnected: true,
  githubUsername: 'koushilvarma',
  githubAvatarUrl: 'https://github.com/koushilvarma.png',
  role: 'admin' as const,
  createdAt: '2025-01-10T10:00:00Z',
};

export const INITIAL_PLATFORM_HEALTH: PlatformHealth = {
  overallStatus: 'OPERATIONAL',
  lastChecked: new Date().toISOString(),
  services: [
    {
      id: 'jenkins',
      name: 'Jenkins CI Engine',
      category: 'CI/CD',
      status: 'OPERATIONAL',
      version: '2.440.3-lts',
      latencyMs: 14,
      uptimePercentage: 99.98,
      message: 'Running 6 parallel pipeline executors',
    },
    {
      id: 'k8s',
      name: 'Kubernetes Cluster (EKS)',
      category: 'Orchestration',
      status: 'OPERATIONAL',
      version: 'v1.29.3',
      latencyMs: 22,
      uptimePercentage: 100.0,
      message: '3/3 Worker Nodes healthy, Control Plane active',
    },
    {
      id: 'registry',
      name: 'Container Registry (ECR)',
      category: 'Registry',
      status: 'OPERATIONAL',
      version: 'v2.8.2',
      latencyMs: 18,
      uptimePercentage: 99.95,
      message: 'Image scanning passed, 0 critical CVEs',
    },
    {
      id: 'prometheus',
      name: 'Prometheus TSDB',
      category: 'Observability',
      status: 'OPERATIONAL',
      version: 'v2.51.0',
      latencyMs: 8,
      uptimePercentage: 99.99,
      message: 'Scraping 48 targets, retention 30d',
    },
    {
      id: 'grafana',
      name: 'Grafana Dashboards',
      category: 'Observability',
      status: 'OPERATIONAL',
      version: 'v10.4.1',
      latencyMs: 12,
      uptimePercentage: 99.94,
      message: 'Dashboards synced with EKS telemetry',
    },
  ],
  cluster: {
    name: 'prod-us-east-1-eks-primary',
    kubernetesVersion: '1.29.3-eks',
    nodesTotal: 6,
    nodesReady: 6,
    podsTotal: 42,
    podsRunning: 41,
  },
};

export const INITIAL_ENVIRONMENTS: Environment[] = [
  {
    id: 'development',
    name: 'Development',
    slug: 'dev',
    description: 'Ephemeral sandbox environment for active feature branches and QA validation.',
    cluster: 'dev-useast1-eks',
    region: 'us-east-1',
    namespace: 'devdeploy-dev',
    activeDeploymentsCount: 3,
    totalProjectsCount: 4,
    health: 'HEALTHY',
    cpuUtilizationPercentage: 38,
    memoryUtilizationPercentage: 54,
    nodesCount: 2,
    ingressUrl: 'https://dev.devdeploy.cloud',
  },
  {
    id: 'staging',
    name: 'Staging',
    slug: 'staging',
    description: 'Pre-production cluster with mirrored traffic and integration testing harnesses.',
    cluster: 'stg-useast1-eks',
    region: 'us-east-1',
    namespace: 'devdeploy-staging',
    activeDeploymentsCount: 2,
    totalProjectsCount: 3,
    health: 'HEALTHY',
    cpuUtilizationPercentage: 45,
    memoryUtilizationPercentage: 62,
    nodesCount: 3,
    ingressUrl: 'https://staging.devdeploy.cloud',
  },
  {
    id: 'production',
    name: 'Production',
    slug: 'prod',
    description: 'High-availability multi-AZ production cluster with HPA autoscaling and automated failover.',
    cluster: 'prod-useast1-eks-primary',
    region: 'us-east-1',
    namespace: 'devdeploy-production',
    activeDeploymentsCount: 4,
    totalProjectsCount: 4,
    health: 'HEALTHY',
    cpuUtilizationPercentage: 64,
    memoryUtilizationPercentage: 71,
    nodesCount: 6,
    ingressUrl: 'https://app.devdeploy.cloud',
  },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-payments-api',
    name: 'payments-api',
    slug: 'payments-api',
    description: 'High-throughput Stripe and PayPal transaction processing microservice.',
    repositoryUrl: 'https://github.com/koushilvarma/payments-api',
    defaultBranch: 'main',
    framework: 'Node.js',
    runtimeVersion: 'Node 20 LTS',
    detectedFiles: ['package.json', 'Dockerfile', 'helm/values.yaml'],
    environment: 'production',
    status: 'RUNNING',
    health: 'HEALTHY',
    applicationUrl: 'https://payments-api.production.devdeploy.cloud',
    lastDeployedAt: new Date(Date.now() - 1000 * 60 * 24).toISOString(), // 24m ago
    activeDeploymentId: 'DEP-1024',
    namespace: 'devdeploy-production',
    defaultResources: {
      cpu: '500m',
      memory: '512Mi',
      replicas: 3,
      containerPort: 8080,
      autoScaling: {
        enabled: true,
        minReplicas: 2,
        maxReplicas: 8,
        targetCPUPercentage: 75,
      },
    },
    totalDeployments: 14,
    createdAt: '2025-01-15T08:30:00Z',
  },
  {
    id: 'proj-portfolio-web',
    name: 'portfolio-web',
    slug: 'portfolio-web',
    description: 'Interactive high-performance Next.js 14 web experience with ISR rendering.',
    repositoryUrl: 'https://github.com/koushilvarma/portfolio-web',
    defaultBranch: 'main',
    framework: 'Next.js',
    runtimeVersion: 'Next.js 14.2 / Node 20',
    detectedFiles: ['next.config.js', 'package.json', 'Dockerfile'],
    environment: 'production',
    status: 'RUNNING',
    health: 'HEALTHY',
    applicationUrl: 'https://portfolio.devdeploy.cloud',
    lastDeployedAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(), // 3h ago
    activeDeploymentId: 'DEP-1021',
    namespace: 'devdeploy-production',
    defaultResources: {
      cpu: '250m',
      memory: '256Mi',
      replicas: 2,
      containerPort: 3000,
    },
    totalDeployments: 9,
    createdAt: '2025-01-18T12:00:00Z',
  },
  {
    id: 'proj-inventory-service',
    name: 'inventory-service',
    slug: 'inventory-service',
    description: 'Real-time warehouse SKU inventory reconciliation service built with Python FastAPI.',
    repositoryUrl: 'https://github.com/koushilvarma/inventory-service',
    defaultBranch: 'main',
    framework: 'FastAPI',
    runtimeVersion: 'Python 3.11',
    detectedFiles: ['main.py', 'requirements.txt', 'Dockerfile'],
    environment: 'staging',
    status: 'RUNNING',
    health: 'HEALTHY',
    applicationUrl: 'https://inventory.staging.devdeploy.cloud',
    lastDeployedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    activeDeploymentId: 'DEP-1018',
    namespace: 'devdeploy-staging',
    defaultResources: {
      cpu: '500m',
      memory: '512Mi',
      replicas: 2,
      containerPort: 8000,
    },
    totalDeployments: 6,
    createdAt: '2025-02-01T14:20:00Z',
  },
  {
    id: 'proj-analytics-dashboard',
    name: 'analytics-dashboard',
    slug: 'analytics-dashboard',
    description: 'Customer analytics reporting interface and live metrics aggregator.',
    repositoryUrl: 'https://github.com/koushilvarma/analytics-dashboard',
    defaultBranch: 'main',
    framework: 'React',
    runtimeVersion: 'Vite / React 18',
    detectedFiles: ['vite.config.ts', 'package.json', 'nginx.conf'],
    environment: 'development',
    status: 'RUNNING',
    health: 'DEGRADED',
    applicationUrl: 'https://analytics.dev.devdeploy.cloud',
    lastDeployedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    activeDeploymentId: 'DEP-1015',
    namespace: 'devdeploy-dev',
    defaultResources: {
      cpu: '250m',
      memory: '256Mi',
      replicas: 1,
      containerPort: 80,
    },
    totalDeployments: 18,
    createdAt: '2025-02-05T09:10:00Z',
  },
];

export const INITIAL_DEPLOYMENTS: Deployment[] = [
  {
    id: 'DEP-1024',
    projectId: 'proj-payments-api',
    projectName: 'payments-api',
    repositoryUrl: 'https://github.com/koushilvarma/payments-api',
    branch: 'main',
    commitHash: '8f4c291',
    commitMessage: 'feat(core): implement idempotent webhook handler for stripe payment intents',
    environment: 'production',
    status: 'RUNNING',
    applicationUrl: 'https://payments-api.production.devdeploy.cloud',
    framework: 'Node.js 20',
    runtimeVersion: 'v20.11.0-alpine',
    namespace: 'devdeploy-production',
    cluster: 'prod-us-east-1-eks-primary',
    imageTag: 'registry.devdeploy.io/payments-api:v1.4.2-8f4c291',
    resources: {
      cpu: '500m',
      memory: '512Mi',
      replicas: 3,
      containerPort: 8080,
      autoScaling: {
        enabled: true,
        minReplicas: 2,
        maxReplicas: 8,
        targetCPUPercentage: 75,
      },
    },
    durationSeconds: 102,
    startedAt: new Date(Date.now() - 1000 * 60 * 24).toISOString(),
    completedAt: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
    deployedBy: {
      name: 'Koushil Varma',
      email: 'koushil@devdeploy.io',
      avatarUrl: INITIAL_USER.avatarUrl,
    },
    podsReady: '3/3 Ready',
    healthStatus: 'HEALTHY',
    responseTimeMs: 38,
    stages: [
      { id: 'repository', name: 'Repository Clone', description: 'Fetch repo & check commit hash', status: 'SUCCESS', durationSeconds: 4 },
      { id: 'validation', name: 'Framework Validation', description: 'Detect manifests & package configs', status: 'SUCCESS', durationSeconds: 2 },
      { id: 'build', name: 'Application Build', description: 'Compile TypeScript & bundle assets', status: 'SUCCESS', durationSeconds: 18 },
      { id: 'tests', name: 'Automated Test Suite', description: 'Run unit & integration tests', status: 'SUCCESS', durationSeconds: 14 },
      { id: 'docker_image', name: 'Docker Image Build', description: 'Multi-stage container build', status: 'SUCCESS', durationSeconds: 26 },
      { id: 'registry_push', name: 'Registry Push (ECR)', description: 'Push container image with digest', status: 'SUCCESS', durationSeconds: 12 },
      { id: 'helm_deployment', name: 'Helm Release', description: 'Render charts & apply manifest delta', status: 'SUCCESS', durationSeconds: 9 },
      { id: 'kubernetes', name: 'Kubernetes Rollout', description: 'Progressive pod rolling replacement', status: 'SUCCESS', durationSeconds: 11 },
      { id: 'health_check', name: 'Health & Ingress Check', description: 'Verify /healthz endpoint & ingress route', status: 'SUCCESS', durationSeconds: 6 },
    ],
  },
  {
    id: 'DEP-1023',
    projectId: 'proj-inventory-service',
    projectName: 'inventory-service',
    repositoryUrl: 'https://github.com/koushilvarma/inventory-service',
    branch: 'fix/deadlock-issue',
    commitHash: '2c9e10a',
    commitMessage: 'fix(db): resolve concurrent inventory lock timeout on postgres batch update',
    environment: 'staging',
    status: 'RUNNING',
    applicationUrl: 'https://inventory.staging.devdeploy.cloud',
    framework: 'FastAPI',
    runtimeVersion: 'Python 3.11-slim',
    namespace: 'devdeploy-staging',
    cluster: 'stg-useast1-eks',
    imageTag: 'registry.devdeploy.io/inventory-service:2c9e10a',
    resources: {
      cpu: '500m',
      memory: '512Mi',
      replicas: 2,
      containerPort: 8000,
    },
    durationSeconds: 88,
    startedAt: new Date(Date.now() - 1000 * 60 * 85).toISOString(),
    completedAt: new Date(Date.now() - 1000 * 60 * 83).toISOString(),
    deployedBy: {
      name: 'Koushil Varma',
      email: 'koushil@devdeploy.io',
      avatarUrl: INITIAL_USER.avatarUrl,
    },
    podsReady: '2/2 Ready',
    healthStatus: 'HEALTHY',
    responseTimeMs: 64,
    stages: [
      { id: 'repository', name: 'Repository Clone', description: 'Fetch repo & check commit hash', status: 'SUCCESS', durationSeconds: 3 },
      { id: 'validation', name: 'Framework Validation', description: 'Detect manifests & package configs', status: 'SUCCESS', durationSeconds: 2 },
      { id: 'build', name: 'Application Build', description: 'Install python dependencies', status: 'SUCCESS', durationSeconds: 12 },
      { id: 'tests', name: 'Automated Test Suite', description: 'Pytest suite passing', status: 'SUCCESS', durationSeconds: 19 },
      { id: 'docker_image', name: 'Docker Image Build', description: 'Build container', status: 'SUCCESS', durationSeconds: 22 },
      { id: 'registry_push', name: 'Registry Push (ECR)', description: 'Push image', status: 'SUCCESS', durationSeconds: 10 },
      { id: 'helm_deployment', name: 'Helm Release', description: 'Apply helm templates', status: 'SUCCESS', durationSeconds: 7 },
      { id: 'kubernetes', name: 'Kubernetes Rollout', description: 'Zero downtime pod rollout', status: 'SUCCESS', durationSeconds: 8 },
      { id: 'health_check', name: 'Health & Ingress Check', description: 'Endpoint returned HTTP 200 OK', status: 'SUCCESS', durationSeconds: 5 },
    ],
  },
  {
    id: 'DEP-1022',
    projectId: 'proj-analytics-dashboard',
    projectName: 'analytics-dashboard',
    repositoryUrl: 'https://github.com/koushilvarma/analytics-dashboard',
    branch: 'feat/export-csv',
    commitHash: '7a13d09',
    commitMessage: 'feat(reports): add streaming CSV exporter for high volume data',
    environment: 'development',
    status: 'FAILED',
    framework: 'React / Vite',
    runtimeVersion: 'Node 20',
    namespace: 'devdeploy-dev',
    cluster: 'dev-useast1-eks',
    imageTag: 'registry.devdeploy.io/analytics-dashboard:7a13d09',
    resources: {
      cpu: '250m',
      memory: '256Mi',
      replicas: 1,
      containerPort: 80,
    },
    durationSeconds: 45,
    startedAt: new Date(Date.now() - 1000 * 60 * 220).toISOString(),
    completedAt: new Date(Date.now() - 1000 * 60 * 219).toISOString(),
    deployedBy: {
      name: 'Koushil Varma',
      email: 'koushil@devdeploy.io',
      avatarUrl: INITIAL_USER.avatarUrl,
    },
    podsReady: '0/1 Ready',
    healthStatus: 'UNHEALTHY',
    errorMessage: 'Docker build failed: npm run test exited with code 1 in src/utils/exporter.test.ts',
    failureReason: 'Unit tests failed: Expected 1000 rows exported, received timeout after 5000ms',
    stages: [
      { id: 'repository', name: 'Repository Clone', description: 'Fetch repo & check commit hash', status: 'SUCCESS', durationSeconds: 3 },
      { id: 'validation', name: 'Framework Validation', description: 'Detect manifests & package configs', status: 'SUCCESS', durationSeconds: 1 },
      { id: 'build', name: 'Application Build', description: 'Vite production build', status: 'SUCCESS', durationSeconds: 16 },
      { id: 'tests', name: 'Automated Test Suite', description: 'Vitest unit tests', status: 'FAILED', durationSeconds: 25, error: 'Test failed: src/utils/exporter.test.ts - timeout error' },
      { id: 'docker_image', name: 'Docker Image Build', description: 'Multi-stage container build', status: 'SKIPPED' },
      { id: 'registry_push', name: 'Registry Push (ECR)', description: 'Push container image', status: 'SKIPPED' },
      { id: 'helm_deployment', name: 'Helm Release', description: 'Render charts & apply manifest', status: 'SKIPPED' },
      { id: 'kubernetes', name: 'Kubernetes Rollout', description: 'Pod rolling replacement', status: 'SKIPPED' },
      { id: 'health_check', name: 'Health & Ingress Check', description: 'Verify /healthz endpoint', status: 'SKIPPED' },
    ],
  },
  {
    id: 'DEP-1021',
    projectId: 'proj-portfolio-web',
    projectName: 'portfolio-web',
    repositoryUrl: 'https://github.com/koushilvarma/portfolio-web',
    branch: 'main',
    commitHash: 'd3f7890',
    commitMessage: 'chore(deps): bump next from 14.1.0 to 14.2.3 and tailwindcss',
    environment: 'production',
    status: 'RUNNING',
    applicationUrl: 'https://portfolio.devdeploy.cloud',
    framework: 'Next.js',
    runtimeVersion: 'Next.js 14.2',
    namespace: 'devdeploy-production',
    cluster: 'prod-us-east-1-eks-primary',
    imageTag: 'registry.devdeploy.io/portfolio-web:d3f7890',
    resources: {
      cpu: '250m',
      memory: '256Mi',
      replicas: 2,
      containerPort: 3000,
    },
    durationSeconds: 94,
    startedAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    completedAt: new Date(Date.now() - 1000 * 60 * 178).toISOString(),
    deployedBy: {
      name: 'Koushil Varma',
      email: 'koushil@devdeploy.io',
      avatarUrl: INITIAL_USER.avatarUrl,
    },
    podsReady: '2/2 Ready',
    healthStatus: 'HEALTHY',
    responseTimeMs: 24,
    stages: [
      { id: 'repository', name: 'Repository Clone', description: 'Fetch repo & check commit hash', status: 'SUCCESS', durationSeconds: 3 },
      { id: 'validation', name: 'Framework Validation', description: 'Detect Next.js app directory', status: 'SUCCESS', durationSeconds: 2 },
      { id: 'build', name: 'Application Build', description: 'Next.js standalone build', status: 'SUCCESS', durationSeconds: 32 },
      { id: 'tests', name: 'Automated Test Suite', description: 'Playwright smoke tests', status: 'SUCCESS', durationSeconds: 15 },
      { id: 'docker_image', name: 'Docker Image Build', description: 'Next.js minimal node:alpine image', status: 'SUCCESS', durationSeconds: 18 },
      { id: 'registry_push', name: 'Registry Push (ECR)', description: 'Push container image', status: 'SUCCESS', durationSeconds: 8 },
      { id: 'helm_deployment', name: 'Helm Release', description: 'Apply helm chart', status: 'SUCCESS', durationSeconds: 6 },
      { id: 'kubernetes', name: 'Kubernetes Rollout', description: 'Rolling update complete', status: 'SUCCESS', durationSeconds: 6 },
      { id: 'health_check', name: 'Health & Ingress Check', description: 'HTTP 200 OK /api/health', status: 'SUCCESS', durationSeconds: 4 },
    ],
  },
];

export const INITIAL_AUDIT_LOGS: AuditEvent[] = [
  {
    id: 'evt-101',
    type: 'deployment',
    title: 'Deployment DEP-1024 succeeded',
    description: 'payments-api v1.4.2 successfully rolled out to Production with 3/3 pods healthy.',
    actor: {
      name: 'Koushil Varma',
      email: 'koushil@devdeploy.io',
      avatarUrl: INITIAL_USER.avatarUrl,
    },
    resourceType: 'deployment',
    resourceId: 'DEP-1024',
    resourceName: 'payments-api',
    status: 'SUCCESS',
    timestamp: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
  },
  {
    id: 'evt-102',
    type: 'deployment',
    title: 'Deployment DEP-1023 completed',
    description: 'inventory-service deployed to Staging cluster from branch fix/deadlock-issue.',
    actor: {
      name: 'Koushil Varma',
      email: 'koushil@devdeploy.io',
      avatarUrl: INITIAL_USER.avatarUrl,
    },
    resourceType: 'deployment',
    resourceId: 'DEP-1023',
    resourceName: 'inventory-service',
    status: 'SUCCESS',
    timestamp: new Date(Date.now() - 1000 * 60 * 83).toISOString(),
  },
  {
    id: 'evt-103',
    type: 'deployment',
    title: 'Deployment DEP-1022 failed',
    description: 'Docker test stage failed for analytics-dashboard on Development environment.',
    actor: {
      name: 'Koushil Varma',
      email: 'koushil@devdeploy.io',
      avatarUrl: INITIAL_USER.avatarUrl,
    },
    resourceType: 'deployment',
    resourceId: 'DEP-1022',
    resourceName: 'analytics-dashboard',
    status: 'FAILED',
    timestamp: new Date(Date.now() - 1000 * 60 * 219).toISOString(),
  },
  {
    id: 'evt-104',
    type: 'cluster',
    title: 'Kubernetes cluster autoscaled',
    description: 'EKS cluster prod-us-east-1 scaled worker node group from 4 to 6 nodes.',
    actor: {
      name: 'System / ClusterAutoscaler',
      email: 'bot@devdeploy.io',
    },
    resourceType: 'environment',
    resourceId: 'production',
    resourceName: 'Production Cluster',
    status: 'INFO',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
  },
  {
    id: 'evt-105',
    type: 'github',
    title: 'GitHub App repository webhook synchronized',
    description: 'Linked repository koushilvarma/payments-api webhooks verified.',
    actor: {
      name: 'Koushil Varma',
      email: 'koushil@devdeploy.io',
      avatarUrl: INITIAL_USER.avatarUrl,
    },
    resourceType: 'project',
    resourceId: 'proj-payments-api',
    resourceName: 'payments-api',
    status: 'SUCCESS',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Deployment Successful',
    message: 'payments-api is live and healthy on Production (3/3 pods ready).',
    type: 'success',
    timestamp: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
    read: false,
    actionUrl: '/deployments/DEP-1024',
  },
  {
    id: 'notif-2',
    title: 'Deployment Alert',
    message: 'DEP-1022 failed during test phase for analytics-dashboard.',
    type: 'error',
    timestamp: new Date(Date.now() - 1000 * 60 * 219).toISOString(),
    read: false,
    actionUrl: '/deployments/DEP-1022',
  },
  {
    id: 'notif-3',
    title: 'EKS Cluster Node Scale',
    message: 'Production worker node group expanded to accommodate higher request throughput.',
    type: 'info',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    read: true,
    actionUrl: '/environments',
  },
];

// Helper to generate dynamic Prometheus metrics for any timeRange
export function generateMetricsForRange(timeRange: TimeRange = '1h'): SystemMetrics {
  let pointsCount = 20;
  let intervalSeconds = 180;

  switch (timeRange) {
    case '15m':
      pointsCount = 15;
      intervalSeconds = 60;
      break;
    case '1h':
      pointsCount = 24;
      intervalSeconds = 150;
      break;
    case '6h':
      pointsCount = 24;
      intervalSeconds = 900;
      break;
    case '24h':
      pointsCount = 24;
      intervalSeconds = 3600;
      break;
    case '7d':
      pointsCount = 28;
      intervalSeconds = 3600 * 6;
      break;
  }

  const now = Date.now();
  const cpuPoints = [];
  const memPoints = [];
  const rpsPoints = [];
  const latencyPoints = [];
  const errorPoints = [];

  for (let i = pointsCount - 1; i >= 0; i--) {
    const timestamp = new Date(now - i * intervalSeconds * 1000);
    const timeLabel = timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const isoString = timestamp.toISOString();

    // Create realistic fluctuating DevOps metrics
    const baseSine = Math.sin(i / 3);
    const noise = (Math.random() - 0.5) * 6;

    const cpuVal = Math.max(12, Math.min(88, Math.round(42 + baseSine * 18 + noise)));
    const memVal = Math.max(30, Math.min(85, Math.round(58 + baseSine * 10 + noise * 0.5)));
    const rpsVal = Math.max(120, Math.round(850 + baseSine * 320 + (Math.random() - 0.5) * 80));
    const latencyVal = Math.max(18, Math.round(42 + baseSine * 14 + (Math.random() - 0.5) * 8));
    const errorVal = parseFloat(Math.max(0.01, Math.min(1.4, 0.08 + (baseSine > 0.6 ? 0.35 : 0.02) + Math.random() * 0.05)).toFixed(2));

    cpuPoints.push({ timestamp: isoString, timeLabel, value: cpuVal });
    memPoints.push({ timestamp: isoString, timeLabel, value: memVal });
    rpsPoints.push({ timestamp: isoString, timeLabel, value: rpsVal });
    latencyPoints.push({ timestamp: isoString, timeLabel, value: latencyVal });
    errorPoints.push({ timestamp: isoString, timeLabel, value: errorVal });
  }

  return {
    cpuUsage: {
      currentPercentage: cpuPoints[cpuPoints.length - 1].value,
      trend: -3.2,
      series: cpuPoints,
    },
    memoryUsage: {
      currentPercentage: memPoints[memPoints.length - 1].value,
      usedBytes: 1024 * 1024 * 1024 * 3.8, // 3.8 GB
      totalBytes: 1024 * 1024 * 1024 * 8.0, // 8.0 GB
      series: memPoints,
    },
    requestRate: {
      currentRps: rpsPoints[rpsPoints.length - 1].value,
      trend: 12.8,
      series: rpsPoints,
    },
    responseLatency: {
      p50Ms: latencyPoints[latencyPoints.length - 1].value,
      p95Ms: Math.round(latencyPoints[latencyPoints.length - 1].value * 1.8),
      p99Ms: Math.round(latencyPoints[latencyPoints.length - 1].value * 2.6),
      series: latencyPoints,
    },
    errorRate: {
      percentage: errorPoints[errorPoints.length - 1].value,
      trend: -0.12,
      series: errorPoints,
    },
    podHealth: {
      ready: 8,
      total: 8,
      restarts: 0,
      pods: [
        { name: 'payments-api-7b89f8c6d-9k2lw', status: 'Running', restarts: 0, age: '24m', cpu: '142m', memory: '248Mi' },
        { name: 'payments-api-7b89f8c6d-px8mq', status: 'Running', restarts: 0, age: '24m', cpu: '128m', memory: '232Mi' },
        { name: 'payments-api-7b89f8c6d-zr4tc', status: 'Running', restarts: 0, age: '24m', cpu: '156m', memory: '260Mi' },
        { name: 'portfolio-web-68f7b5df9b-v4q1x', status: 'Running', restarts: 0, age: '3h', cpu: '48m', memory: '112Mi' },
        { name: 'portfolio-web-68f7b5df9b-m9s8a', status: 'Running', restarts: 0, age: '3h', cpu: '52m', memory: '118Mi' },
        { name: 'inventory-service-5d6c8b74c-8pl2v', status: 'Running', restarts: 0, age: '85m', cpu: '110m', memory: '310Mi' },
        { name: 'inventory-service-5d6c8b74c-4x9kt', status: 'Running', restarts: 0, age: '85m', cpu: '98m', memory: '298Mi' },
        { name: 'analytics-dashboard-749bf6975c-h7v2b', status: 'Running', restarts: 1, age: '12h', cpu: '34m', memory: '86Mi' },
      ],
    },
  };
}
