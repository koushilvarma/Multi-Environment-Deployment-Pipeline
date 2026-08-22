import { Deployment, LogEntry, StageId, StageStatus, DeploymentStatus } from '../types';

export interface DeploymentLogEvent {
  deploymentId: string;
  log: LogEntry;
}

type LogSubscriber = (event: DeploymentLogEvent) => void;
type DeploymentSubscriber = (deployment: Deployment) => void;

class LiveDeploymentEngine {
  private deployments: Map<string, Deployment> = new Map();
  private logs: Map<string, LogEntry[]> = new Map();
  private logSubscribers: Set<LogSubscriber> = new Set();
  private deploymentSubscribers: Set<DeploymentSubscriber> = new Set();
  private activeTimers: Map<string, NodeJS.Timeout[]> = new Map();

  constructor() {
    // We will initialize from storage if available or populate from mock
  }

  public registerInitialDeployments(initialDeployments: Deployment[]) {
    initialDeployments.forEach((dep) => {
      if (!this.deployments.has(dep.id)) {
        this.deployments.set(dep.id, { ...dep });
        this.generateHistoricalLogs(dep);
      }
    });
  }

  public getDeployment(id: string): Deployment | undefined {
    return this.deployments.get(id);
  }

  public getAllDeployments(): Deployment[] {
    return Array.from(this.deployments.values()).sort(
      (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
    );
  }

  public getLogs(deploymentId: string): LogEntry[] {
    return this.logs.get(deploymentId) || [];
  }

  public subscribeLogs(subscriber: LogSubscriber): () => void {
    this.logSubscribers.add(subscriber);
    return () => this.logSubscribers.delete(subscriber);
  }

  public subscribeDeployments(subscriber: DeploymentSubscriber): () => void {
    this.deploymentSubscribers.add(subscriber);
    return () => this.deploymentSubscribers.delete(subscriber);
  }

  public notifyDeployment(deployment: Deployment) {
    this.deployments.set(deployment.id, { ...deployment });
    this.deploymentSubscribers.forEach((sub) => {
      try {
        sub(deployment);
      } catch (err) {
        console.error('Subscriber error', err);
      }
    });
  }

  public emitLog(deploymentId: string, level: LogEntry['level'], message: string, stageId?: StageId) {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0]; // e.g. 12:43:01
    const log: LogEntry = {
      id: `${deploymentId}_log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: timeStr,
      stageId,
      level,
      message,
    };

    if (!this.logs.has(deploymentId)) {
      this.logs.set(deploymentId, []);
    }
    this.logs.get(deploymentId)!.push(log);

    this.logSubscribers.forEach((sub) => {
      try {
        sub({ deploymentId, log });
      } catch (err) {
        console.error('Log subscriber error', err);
      }
    });
  }

  public startLivePipeline(deployment: Deployment, shouldFail = false) {
    this.deployments.set(deployment.id, { ...deployment });
    this.logs.set(deployment.id, []);
    this.notifyDeployment(deployment);

    const timeouts: NodeJS.Timeout[] = [];
    this.activeTimers.set(deployment.id, timeouts);

    const stagesConfig: Array<{
      id: StageId;
      name: string;
      statusDuring: DeploymentStatus;
      durationMs: number;
      logMessages: Array<{ level: LogEntry['level']; text: string; delayMs: number }>;
    }> = [
      {
        id: 'repository',
        name: 'Repository Clone',
        statusDuring: 'VALIDATING',
        durationMs: 2200,
        logMessages: [
          { level: 'info', text: `$ devdeploy-agent pipeline-init --id=${deployment.id}`, delayMs: 100 },
          { level: 'info', text: `Cloning repository: ${deployment.repositoryUrl} (branch: ${deployment.branch})...`, delayMs: 400 },
          { level: 'stdout', text: `remote: Enumerating objects: 248, done.`, delayMs: 900 },
          { level: 'stdout', text: `remote: Compressing objects: 100% (142/142), done.`, delayMs: 1400 },
          { level: 'stdout', text: `HEAD is now at ${deployment.commitHash} "${deployment.commitMessage}"`, delayMs: 1800 },
          { level: 'success', text: `✓ Repository cloned and checked out successfully in 2.1s`, delayMs: 2100 },
        ],
      },
      {
        id: 'validation',
        name: 'Framework Validation',
        statusDuring: 'VALIDATING',
        durationMs: 2000,
        logMessages: [
          { level: 'info', text: `Detecting project structure and build configuration...`, delayMs: 200 },
          { level: 'stdout', text: `Found manifest: package.json (runtime: ${deployment.framework})`, delayMs: 600 },
          { level: 'stdout', text: `Validated port: ${deployment.resources.containerPort} | CPU: ${deployment.resources.cpu} | Memory: ${deployment.resources.memory}`, delayMs: 1100 },
          { level: 'stdout', text: `Validated Kubernetes target namespace: ${deployment.namespace}`, delayMs: 1500 },
          { level: 'success', text: `✓ Application architecture validated. Generating Helm release templates.`, delayMs: 1900 },
        ],
      },
      {
        id: 'build',
        name: 'Application Build',
        statusDuring: 'BUILDING',
        durationMs: 3500,
        logMessages: [
          { level: 'info', text: `Initializing isolated ephemeral container builder...`, delayMs: 200 },
          { level: 'stdout', text: `> npm ci --prefer-offline --no-audit`, delayMs: 700 },
          { level: 'stdout', text: `added 612 packages in 1.42s`, delayMs: 1500 },
          { level: 'stdout', text: `> npm run build`, delayMs: 1900 },
          { level: 'stdout', text: `vite v6.0.5 building for production...`, delayMs: 2500 },
          { level: 'stdout', text: `✓ 142 modules transformed. Output: dist/ (bundle size: 486 KB)`, delayMs: 3100 },
          { level: 'success', text: `✓ Build artifacts compiled successfully.`, delayMs: 3400 },
        ],
      },
      {
        id: 'tests',
        name: 'Automated Test Suite',
        statusDuring: 'TESTING',
        durationMs: 2800,
        logMessages: [
          { level: 'info', text: `Executing automated test suite...`, delayMs: 200 },
          { level: 'stdout', text: `RUN  v1.4.0 /workspace`, delayMs: 600 },
          { level: 'stdout', text: `✓ src/controllers/health.test.ts (4 tests) [12ms]`, delayMs: 1200 },
          { level: 'stdout', text: `✓ src/services/transaction.test.ts (18 tests) [84ms]`, delayMs: 1800 },
          { level: 'stdout', text: `✓ src/middleware/auth.test.ts (9 tests) [36ms]`, delayMs: 2300 },
          { level: 'success', text: `✓ Test Results: 31 passed, 0 failed, 100% assertions satisfied.`, delayMs: 2700 },
        ],
      },
      {
        id: 'docker_image',
        name: 'Docker Image Build',
        statusDuring: 'DOCKER_BUILD',
        durationMs: 3800,
        logMessages: [
          { level: 'info', text: `Building OCI compliant multi-stage container image...`, delayMs: 200 },
          { level: 'stdout', text: `[1/3] FROM node:20-alpine AS builder`, delayMs: 700 },
          { level: 'stdout', text: `[2/3] COPY package*.json ./ && RUN npm ci --omit=dev`, delayMs: 1500 },
          { level: 'stdout', text: `[3/3] COPY --from=builder /workspace/dist /app`, delayMs: 2400 },
          { level: 'stdout', text: `Exporting image layers sha256:4f8e912c9b634812a...`, delayMs: 3100 },
          { level: 'success', text: `✓ Image tagged: ${deployment.imageTag} (size: 78.4 MB)`, delayMs: 3700 },
        ],
      },
      {
        id: 'registry_push',
        name: 'Registry Push (ECR)',
        statusDuring: 'PUSHING',
        durationMs: 2600,
        logMessages: [
          { level: 'info', text: `Authenticating with AWS ECR Container Registry...`, delayMs: 200 },
          { level: 'stdout', text: `Pushing layer 8f4c291... [Mounted from cache]`, delayMs: 700 },
          { level: 'stdout', text: `Pushing layer a924f0c... 100% [34.2 MB / 34.2 MB]`, delayMs: 1500 },
          { level: 'stdout', text: `Image digest: sha256:7b21908ab9e7104f46927c81a2e994`, delayMs: 2100 },
          { level: 'success', text: `✓ Image pushed to ${deployment.imageTag}`, delayMs: 2500 },
        ],
      },
      {
        id: 'helm_deployment',
        name: 'Helm Release',
        statusDuring: 'DEPLOYING',
        durationMs: 2400,
        logMessages: [
          { level: 'info', text: `Rendering Helm release '${deployment.projectName}' into namespace '${deployment.namespace}'...`, delayMs: 200 },
          { level: 'stdout', text: `Applying Kubernetes Deployment manifest: replicas=${deployment.resources.replicas}`, delayMs: 700 },
          { level: 'stdout', text: `Configuring ClusterIP Service (Port ${deployment.resources.containerPort})`, delayMs: 1300 },
          { level: 'stdout', text: `Configuring Ingress route with TLS cert-manager: ${deployment.applicationUrl}`, delayMs: 1800 },
          { level: 'success', text: `✓ Helm upgrade --install release '${deployment.projectName}' completed.`, delayMs: 2300 },
        ],
      },
      {
        id: 'kubernetes',
        name: 'Kubernetes Rollout',
        statusDuring: 'DEPLOYING',
        durationMs: 3000,
        logMessages: [
          { level: 'info', text: `Waiting for Kubernetes rollout deployment to finish...`, delayMs: 200 },
          { level: 'stdout', text: `Pod 1/${deployment.resources.replicas}: ContainerCreating -> Running -> Ready`, delayMs: 900 },
          { level: 'stdout', text: `Pod 2/${deployment.resources.replicas}: ContainerCreating -> Running -> Ready`, delayMs: 1800 },
          { level: 'stdout', text: `Old deployment replica set scaled to 0 pods gracefully.`, delayMs: 2400 },
          { level: 'success', text: `✓ All ${deployment.resources.replicas} pods ready on cluster '${deployment.cluster}'.`, delayMs: 2900 },
        ],
      },
      {
        id: 'health_check',
        name: 'Health & Ingress Check',
        statusDuring: 'HEALTH_CHECK',
        durationMs: 2000,
        logMessages: [
          { level: 'info', text: `Probing ingress routing and HTTP readiness...`, delayMs: 200 },
          { level: 'stdout', text: `GET ${deployment.applicationUrl}/healthz -> HTTP 200 OK (latency: 34ms)`, delayMs: 800 },
          { level: 'stdout', text: `Prometheus metric scrape target registered on port ${deployment.resources.containerPort}.`, delayMs: 1400 },
          { level: 'success', text: `🚀 Deployment successfully completed and healthy!`, delayMs: 1900 },
        ],
      },
    ];

    let accumulatedTimeMs = 0;

    stagesConfig.forEach((stageCfg, stageIndex) => {
      // Step: Start Stage
      const startTimer = setTimeout(() => {
        const currentDep = this.deployments.get(deployment.id);
        if (!currentDep || currentDep.status === 'CANCELLED') return;

        currentDep.status = stageCfg.statusDuring;
        currentDep.currentStageId = stageCfg.id;
        currentDep.stages[stageIndex].status = 'RUNNING';
        currentDep.stages[stageIndex].startedAt = new Date().toISOString();
        this.notifyDeployment(currentDep);
      }, accumulatedTimeMs);
      timeouts.push(startTimer);

      // Log messages inside stage
      stageCfg.logMessages.forEach((msg) => {
        const logTimer = setTimeout(() => {
          const currentDep = this.deployments.get(deployment.id);
          if (!currentDep || currentDep.status === 'CANCELLED') return;
          this.emitLog(deployment.id, msg.level, msg.text, stageCfg.id);
        }, accumulatedTimeMs + msg.delayMs);
        timeouts.push(logTimer);
      });

      // Handle Failure Simulation if triggered
      if (shouldFail && stageIndex === 3) {
        // Fail at tests stage
        const failTimer = setTimeout(() => {
          const currentDep = this.deployments.get(deployment.id);
          if (!currentDep || currentDep.status === 'CANCELLED') return;

          currentDep.status = 'FAILED';
          currentDep.stages[stageIndex].status = 'FAILED';
          currentDep.stages[stageIndex].error = 'Test suite failed with exit code 1';
          currentDep.errorMessage = 'Automated unit tests failed in transaction.test.ts';
          currentDep.failureReason = 'AssertionError: expected status 200 but received 500 in mocked gateway';
          currentDep.completedAt = new Date().toISOString();

          // Mark remaining as skipped
          for (let k = stageIndex + 1; k < currentDep.stages.length; k++) {
            currentDep.stages[k].status = 'SKIPPED';
          }

          this.emitLog(deployment.id, 'stderr', `ERROR: Automated tests failed with exit code 1.`, stageCfg.id);
          this.notifyDeployment(currentDep);
        }, accumulatedTimeMs + stageCfg.durationMs);
        timeouts.push(failTimer);
        return;
      }

      // Complete Stage
      accumulatedTimeMs += stageCfg.durationMs;
      const completeTimer = setTimeout(() => {
        const currentDep = this.deployments.get(deployment.id);
        if (!currentDep || currentDep.status === 'CANCELLED') return;

        currentDep.stages[stageIndex].status = 'SUCCESS';
        currentDep.stages[stageIndex].completedAt = new Date().toISOString();
        currentDep.stages[stageIndex].durationSeconds = Math.round(stageCfg.durationMs / 1000);

        // If last stage, mark deployment as RUNNING
        if (stageIndex === stagesConfig.length - 1) {
          currentDep.status = 'RUNNING';
          currentDep.completedAt = new Date().toISOString();
          currentDep.durationSeconds = Math.round(accumulatedTimeMs / 1000);
          currentDep.podsReady = `${currentDep.resources.replicas}/${currentDep.resources.replicas} Ready`;
          currentDep.healthStatus = 'HEALTHY';
          currentDep.responseTimeMs = Math.floor(25 + Math.random() * 25);
          this.notifyDeployment(currentDep);
        } else {
          this.notifyDeployment(currentDep);
        }
      }, accumulatedTimeMs);
      timeouts.push(completeTimer);
    });
  }

  public cancelDeployment(deploymentId: string): Deployment | undefined {
    const dep = this.deployments.get(deploymentId);
    if (!dep) return undefined;

    // Clear active timers
    const timers = this.activeTimers.get(deploymentId);
    if (timers) {
      timers.forEach((t) => clearTimeout(t));
      this.activeTimers.delete(deploymentId);
    }

    dep.status = 'CANCELLED';
    dep.completedAt = new Date().toISOString();
    dep.stages.forEach((s) => {
      if (s.status === 'RUNNING') s.status = 'FAILED';
      else if (s.status === 'PENDING') s.status = 'SKIPPED';
    });

    this.emitLog(deploymentId, 'warn', `Deployment was manually cancelled by operator.`);
    this.notifyDeployment(dep);
    return dep;
  }

  private generateHistoricalLogs(dep: Deployment) {
    const logs: LogEntry[] = [];
    const baseTime = new Date(dep.startedAt);

    dep.stages.forEach((st) => {
      if (st.status === 'SUCCESS') {
        const timeStr = baseTime.toTimeString().split(' ')[0];
        logs.push({
          id: `${dep.id}_hist_${st.id}_1`,
          timestamp: timeStr,
          stageId: st.id,
          level: 'info',
          message: `Stage [${st.name}] started...`,
        });
        logs.push({
          id: `${dep.id}_hist_${st.id}_2`,
          timestamp: timeStr,
          stageId: st.id,
          level: 'stdout',
          message: `${st.description} completed cleanly.`,
        });
        logs.push({
          id: `${dep.id}_hist_${st.id}_3`,
          timestamp: timeStr,
          stageId: st.id,
          level: 'success',
          message: `✓ ${st.name} succeeded in ${st.durationSeconds || 4}s`,
        });
      } else if (st.status === 'FAILED') {
        const timeStr = baseTime.toTimeString().split(' ')[0];
        logs.push({
          id: `${dep.id}_hist_${st.id}_err`,
          timestamp: timeStr,
          stageId: st.id,
          level: 'stderr',
          message: `FAILURE: ${st.error || dep.errorMessage || 'Stage execution failed with non-zero exit code'}`,
        });
      }
    });

    this.logs.set(dep.id, logs);
  }
}

export const liveDeploymentEngine = new LiveDeploymentEngine();
