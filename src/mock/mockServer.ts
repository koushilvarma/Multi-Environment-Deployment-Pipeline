import { 
  Project, 
  Deployment, 
  FrameworkDetectionResult, 
  CreateDeploymentRequest, 
  SystemMetrics, 
  TimeRange, 
  Environment, 
  PlatformHealth, 
  AuditEvent, 
  NotificationItem, 
  User 
} from '../types';
import { 
  INITIAL_USER, 
  INITIAL_PROJECTS, 
  INITIAL_DEPLOYMENTS, 
  INITIAL_ENVIRONMENTS, 
  INITIAL_PLATFORM_HEALTH, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_NOTIFICATIONS, 
  generateMetricsForRange 
} from './data';
import { liveDeploymentEngine } from './liveDeployer';

// Initialize live deployment engine with initial datasets
liveDeploymentEngine.registerInitialDeployments(INITIAL_DEPLOYMENTS);

class MockBackendService {
  private user: User = { ...INITIAL_USER };
  private projects: Project[] = [...INITIAL_PROJECTS];
  private environments: Environment[] = [...INITIAL_ENVIRONMENTS];
  private auditLogs: AuditEvent[] = [...INITIAL_AUDIT_LOGS];
  private notifications: NotificationItem[] = [...INITIAL_NOTIFICATIONS];
  private nextDepNumber = 1025;

  private async delay(ms = 350): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // --- Auth Endpoints ---
  public async getCurrentUser(): Promise<User> {
    await this.delay(150);
    return this.user;
  }

  public async updateProfile(data: Partial<User>): Promise<User> {
    await this.delay(250);
    this.user = { ...this.user, ...data };
    return this.user;
  }

  public async connectGitHub(username = 'koushilvarma'): Promise<User> {
    await this.delay(400);
    this.user.githubConnected = true;
    this.user.githubUsername = username;
    this.user.githubAvatarUrl = `https://github.com/${username}.png`;
    return this.user;
  }

  public async disconnectGitHub(): Promise<User> {
    await this.delay(300);
    this.user.githubConnected = false;
    this.user.githubUsername = undefined;
    return this.user;
  }

  // --- GitHub & Repository Validation ---
  public async validateRepository(url: string): Promise<{
    valid: boolean;
    owner: string;
    repo: string;
    defaultBranch: string;
    branches: string[];
    visibility: 'public' | 'private';
    detectedFramework: FrameworkDetectionResult;
  }> {
    await this.delay(650); // realistic GitHub API check

    const cleanUrl = url.trim();
    if (!cleanUrl || !cleanUrl.includes('github.com')) {
      throw new Error('Please enter a valid GitHub repository URL (e.g. https://github.com/username/project)');
    }

    const parts = cleanUrl.replace(/https?:\/\/(www\.)?github\.com\//, '').replace(/\.git$/, '').split('/');
    const owner = parts[0] || 'koushilvarma';
    const repo = parts[1] || 'sample-app';

    // Framework detection inference based on repo name or sample
    let detectedFramework: FrameworkDetectionResult = {
      detected: true,
      framework: 'Node.js',
      name: 'Node.js Application',
      version: 'Node 20 LTS',
      detectedFrom: 'package.json',
      defaultPort: 3000,
      buildCommand: 'npm run build',
      startCommand: 'npm start',
      suggestedCpu: '500m',
      suggestedMemory: '512Mi',
      confidence: 0.98,
    };

    if (repo.includes('python') || repo.includes('fastapi') || repo.includes('flask') || repo.includes('django')) {
      detectedFramework = {
        detected: true,
        framework: 'FastAPI',
        name: 'Python FastAPI Microservice',
        version: 'Python 3.11',
        detectedFrom: 'requirements.txt',
        defaultPort: 8000,
        buildCommand: 'pip install -r requirements.txt',
        startCommand: 'uvicorn main:app --host 0.0.0.0 --port 8000',
        suggestedCpu: '500m',
        suggestedMemory: '512Mi',
        confidence: 0.95,
      };
    } else if (repo.includes('next') || repo.includes('web') || repo.includes('frontend') || repo.includes('ui')) {
      detectedFramework = {
        detected: true,
        framework: 'Next.js',
        name: 'Next.js 14 SSR/SSG Application',
        version: 'Next.js 14.2 / Node 20',
        detectedFrom: 'next.config.js',
        defaultPort: 3000,
        buildCommand: 'npm run build',
        startCommand: 'npm run start',
        suggestedCpu: '500m',
        suggestedMemory: '512Mi',
        confidence: 0.99,
      };
    } else if (repo.includes('spring') || repo.includes('java')) {
      detectedFramework = {
        detected: true,
        framework: 'Spring Boot',
        name: 'Java Spring Boot Enterprise API',
        version: 'Java 21 / Spring Boot 3.2',
        detectedFrom: 'pom.xml',
        defaultPort: 8080,
        buildCommand: './mvnw clean package -DskipTests=false',
        startCommand: 'java -jar target/app.jar',
        suggestedCpu: '1000m',
        suggestedMemory: '1024Mi',
        confidence: 0.96,
      };
    }

    return {
      valid: true,
      owner,
      repo,
      defaultBranch: 'main',
      branches: ['main', 'staging', 'develop', 'feat/kubernetes-pipeline'],
      visibility: 'public',
      detectedFramework,
    };
  }

  // --- Deployments Endpoints ---
  public async getDeployments(): Promise<Deployment[]> {
    await this.delay(200);
    return liveDeploymentEngine.getAllDeployments();
  }

  public async getDeployment(id: string): Promise<Deployment> {
    await this.delay(150);
    const dep = liveDeploymentEngine.getDeployment(id);
    if (!dep) throw new Error(`Deployment ${id} not found`);
    return dep;
  }

  public async createDeployment(req: CreateDeploymentRequest): Promise<{ deploymentId: string; status: string; deployment: Deployment }> {
    await this.delay(450);

    const depId = `DEP-${this.nextDepNumber++}`;
    const urlParts = req.repositoryUrl.replace(/https?:\/\/(www\.)?github\.com\//, '').replace(/\.git$/, '').split('/');
    const projectName = urlParts[1] || 'sample-app';
    const projectId = `proj-${projectName}`;

    const appUrl = `https://${projectName}.${req.environment}.devdeploy.cloud`;
    const imageTag = `registry.devdeploy.io/${projectName}:${req.branch}-${Math.random().toString(36).substring(2, 7)}`;

    const newDep: Deployment = {
      id: depId,
      projectId,
      projectName,
      repositoryUrl: req.repositoryUrl,
      branch: req.branch,
      commitHash: Math.random().toString(36).substring(2, 9),
      commitMessage: `chore(deploy): trigger rollout on ${req.environment} via DevDeploy web console`,
      environment: req.environment,
      status: 'QUEUED',
      applicationUrl: appUrl,
      framework: 'Node.js 20',
      namespace: `devdeploy-${req.environment}`,
      cluster: req.environment === 'production' ? 'prod-us-east-1-eks-primary' : `${req.environment}-useast1-eks`,
      imageTag,
      resources: {
        cpu: req.resources.cpu || '500m',
        memory: req.resources.memory || '512Mi',
        replicas: req.replicas || 2,
        containerPort: req.containerPort || 3000,
        autoScaling: req.autoScaling,
      },
      durationSeconds: 0,
      startedAt: new Date().toISOString(),
      deployedBy: {
        name: this.user.name,
        email: this.user.email,
        avatarUrl: this.user.avatarUrl,
      },
      stages: [
        { id: 'repository', name: 'Repository Clone', description: 'Fetch repo & check commit hash', status: 'PENDING' },
        { id: 'validation', name: 'Framework Validation', description: 'Detect manifests & package configs', status: 'PENDING' },
        { id: 'build', name: 'Application Build', description: 'Compile TypeScript & bundle assets', status: 'PENDING' },
        { id: 'tests', name: 'Automated Test Suite', description: 'Run unit & integration tests', status: 'PENDING' },
        { id: 'docker_image', name: 'Docker Image Build', description: 'Multi-stage container build', status: 'PENDING' },
        { id: 'registry_push', name: 'Registry Push (ECR)', description: 'Push container image with digest', status: 'PENDING' },
        { id: 'helm_deployment', name: 'Helm Release', description: 'Render charts & apply manifest delta', status: 'PENDING' },
        { id: 'kubernetes', name: 'Kubernetes Rollout', description: 'Progressive pod rolling replacement', status: 'PENDING' },
        { id: 'health_check', name: 'Health & Ingress Check', description: 'Verify /healthz endpoint & ingress route', status: 'PENDING' },
      ],
    };

    // Ensure project exists in projects list
    const existingProj = this.projects.find((p) => p.name === projectName || p.id === projectId);
    if (!existingProj) {
      this.projects.unshift({
        id: projectId,
        name: projectName,
        slug: projectName,
        description: `Automated cloud deployment for ${projectName}`,
        repositoryUrl: req.repositoryUrl,
        defaultBranch: req.branch,
        framework: 'Node.js',
        runtimeVersion: 'Node 20 LTS',
        detectedFiles: ['package.json', 'Dockerfile'],
        environment: req.environment,
        status: 'QUEUED',
        health: 'HEALTHY',
        applicationUrl: appUrl,
        lastDeployedAt: new Date().toISOString(),
        activeDeploymentId: depId,
        namespace: `devdeploy-${req.environment}`,
        defaultResources: newDep.resources,
        totalDeployments: 1,
        createdAt: new Date().toISOString(),
      });
    } else {
      existingProj.lastDeployedAt = new Date().toISOString();
      existingProj.activeDeploymentId = depId;
      existingProj.totalDeployments += 1;
      existingProj.environment = req.environment;
      existingProj.applicationUrl = appUrl;
    }

    // Add Audit Log
    this.auditLogs.unshift({
      id: `evt-${Date.now()}`,
      type: 'deployment',
      title: `Deployment ${depId} started`,
      description: `Started automated pipeline for ${projectName} on ${req.environment}`,
      actor: {
        name: this.user.name,
        email: this.user.email,
        avatarUrl: this.user.avatarUrl,
      },
      resourceType: 'deployment',
      resourceId: depId,
      resourceName: projectName,
      status: 'INFO',
      timestamp: new Date().toISOString(),
    });

    // Start asynchronous simulation
    liveDeploymentEngine.startLivePipeline(newDep);

    return {
      deploymentId: depId,
      status: 'QUEUED',
      deployment: newDep,
    };
  }

  public async cancelDeployment(id: string): Promise<Deployment> {
    await this.delay(200);
    const dep = liveDeploymentEngine.cancelDeployment(id);
    if (!dep) throw new Error(`Deployment ${id} not found`);

    this.auditLogs.unshift({
      id: `evt-${Date.now()}`,
      type: 'deployment',
      title: `Deployment ${id} cancelled`,
      description: `Deployment ${id} was manually aborted by operator.`,
      actor: {
        name: this.user.name,
        email: this.user.email,
        avatarUrl: this.user.avatarUrl,
      },
      resourceType: 'deployment',
      resourceId: id,
      resourceName: dep.projectName,
      status: 'WARNING',
      timestamp: new Date().toISOString(),
    });

    return dep;
  }

  public async redeploy(id: string): Promise<{ deploymentId: string; status: string; deployment: Deployment }> {
    const prev = liveDeploymentEngine.getDeployment(id);
    if (!prev) throw new Error(`Deployment ${id} not found`);

    return this.createDeployment({
      repositoryUrl: prev.repositoryUrl,
      branch: prev.branch,
      environment: prev.environment,
      replicas: prev.resources.replicas,
      containerPort: prev.resources.containerPort,
      resources: {
        cpu: prev.resources.cpu,
        memory: prev.resources.memory,
      },
      autoScaling: prev.resources.autoScaling,
    });
  }

  public async rollback(id: string): Promise<{ deploymentId: string; status: string; deployment: Deployment }> {
    const target = liveDeploymentEngine.getDeployment(id);
    if (!target) throw new Error(`Deployment ${id} not found`);

    const result = await this.createDeployment({
      repositoryUrl: target.repositoryUrl,
      branch: target.branch,
      environment: target.environment,
      replicas: target.resources.replicas,
      containerPort: target.resources.containerPort,
      resources: {
        cpu: target.resources.cpu,
        memory: target.resources.memory,
      },
    });

    result.deployment.commitMessage = `rollback: Revert to verified deployment commit ${target.commitHash}`;
    result.deployment.rollbackVersionId = id;

    this.auditLogs.unshift({
      id: `evt-${Date.now()}`,
      type: 'rollback',
      title: `Rollback triggered for ${target.projectName}`,
      description: `Targeting previous stable release from deployment ${id} (${target.commitHash})`,
      actor: {
        name: this.user.name,
        email: this.user.email,
        avatarUrl: this.user.avatarUrl,
      },
      resourceType: 'deployment',
      resourceId: result.deploymentId,
      resourceName: target.projectName,
      status: 'INFO',
      timestamp: new Date().toISOString(),
    });

    return result;
  }

  // --- Projects Endpoints ---
  public async getProjects(): Promise<Project[]> {
    await this.delay(200);
    return this.projects;
  }

  public async getProject(id: string): Promise<Project> {
    await this.delay(150);
    const proj = this.projects.find((p) => p.id === id || p.slug === id);
    if (!proj) throw new Error(`Project ${id} not found`);
    return proj;
  }

  // --- Environments Endpoints ---
  public async getEnvironments(): Promise<Environment[]> {
    await this.delay(180);
    return this.environments;
  }

  // --- Observability & Metrics Endpoints ---
  public async getMetrics(_projectId?: string, timeRange: TimeRange = '1h'): Promise<SystemMetrics> {
    await this.delay(250);
    return generateMetricsForRange(timeRange);
  }

  public async getPlatformHealth(): Promise<PlatformHealth> {
    await this.delay(150);
    return {
      ...INITIAL_PLATFORM_HEALTH,
      lastChecked: new Date().toISOString(),
    };
  }

  // --- Activities & Notifications ---
  public async getActivity(): Promise<AuditEvent[]> {
    await this.delay(200);
    return this.auditLogs;
  }

  public async getNotifications(): Promise<NotificationItem[]> {
    await this.delay(150);
    return this.notifications;
  }

  public async markNotificationRead(id: string): Promise<void> {
    const notif = this.notifications.find((n) => n.id === id);
    if (notif) notif.read = true;
  }

  public async markAllNotificationsRead(): Promise<void> {
    this.notifications.forEach((n) => (n.read = true));
  }
}

export const mockBackend = new MockBackendService();
