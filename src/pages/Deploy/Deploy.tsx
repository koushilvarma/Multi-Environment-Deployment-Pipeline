import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import * as githubApi from '../../api/github';
import * as deploymentsApi from '../../api/deployments';
import { PageHeader } from '../../components/ui/PageHeader';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { 
  Github, 
  CheckCircle2, 
  Rocket, 
  Layers, 
  Cpu, 
  HardDrive, 
  Sliders, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  ShieldCheck, 
  Zap 
} from 'lucide-react';
import { RepoValidationResponse } from '../../api/github';
import { cn } from '../../utils/cn';

export function Deploy() {
  const navigate = useNavigate();
  const { toast } = useNotifications();

  // Form State
  const [repoUrl, setRepoUrl] = useState('https://github.com/example/sample-node-app');
  const [isValidating, setIsValidating] = useState(false);
  const [validatedData, setValidatedData] = useState<RepoValidationResponse | null>(null);

  const [selectedBranch, setSelectedBranch] = useState('main');
  const [environment, setEnvironment] = useState<'development' | 'staging' | 'production'>('development');
  const [replicas, setReplicas] = useState(2);
  const [containerPort, setContainerPort] = useState(3000);

  // Advanced Kubernetes Configuration
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [cpu, setCpu] = useState('500m');
  const [memory, setMemory] = useState('512Mi');
  const [hpaEnabled, setHpaEnabled] = useState(false);
  const [minReplicas, setMinReplicas] = useState(2);
  const [maxReplicas, setMaxReplicas] = useState(6);
  const [targetCpuPercent, setTargetCpuPercent] = useState(75);

  const [isDeploying, setIsDeploying] = useState(false);

  // Repository Validation Trigger
  const handleValidateRepo = async () => {
    if (!repoUrl.trim()) {
      toast({
        title: 'Validation Error',
        message: 'Please enter a GitHub repository URL',
        type: 'error',
      });
      return;
    }

    try {
      setIsValidating(true);
      const res = await githubApi.validateRepository(repoUrl);
      setValidatedData(res);
      setSelectedBranch(res.defaultBranch);
      setContainerPort(res.detectedFramework.defaultPort);
      setCpu(res.detectedFramework.suggestedCpu);
      setMemory(res.detectedFramework.suggestedMemory);

      toast({
        title: '✓ Repository Verified',
        message: `Detected ${res.detectedFramework.name} from ${res.detectedFramework.detectedFrom}`,
        type: 'success',
      });
    } catch (err: any) {
      toast({
        title: 'Validation Failed',
        message: err.message || 'Could not access repository.',
        type: 'error',
      });
      setValidatedData(null);
    } finally {
      setIsValidating(false);
    }
  };

  // Quick Preset Clickers for smooth demo testing
  const handleSelectPreset = (url: string) => {
    setRepoUrl(url);
    setValidatedData(null);
  };

  // Submit and Launch Pipeline
  const handleDeploy = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validatedData) {
      toast({
        title: 'Validation required',
        message: 'Please validate your GitHub repository first before deploying.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsDeploying(true);
      toast({
        title: '🚀 Initiating Deployment',
        message: 'Provisioning Jenkins pipeline executor & Kubernetes pods...',
        type: 'info',
      });

      const response = await deploymentsApi.createDeployment({
        repositoryUrl: repoUrl,
        branch: selectedBranch,
        environment,
        replicas,
        containerPort,
        resources: {
          cpu,
          memory,
        },
        autoScaling: hpaEnabled
          ? {
              enabled: true,
              minReplicas,
              maxReplicas,
              targetCPUPercentage: targetCpuPercent,
            }
          : undefined,
      });

      // Redirect immediately to live deployment pipeline
      navigate(`/deployments/${response.deploymentId}`);
    } catch (err: any) {
      toast({
        title: 'Deployment Failed',
        message: err.message || 'Failed to dispatch deployment pipeline.',
        type: 'error',
      });
      setIsDeploying(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Deploy a new application"
        description="Connect a GitHub repository and deploy it to your Kubernetes environment in one click."
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'New Deployment' },
        ]}
      />

      <form onSubmit={handleDeploy} className="space-y-6">
        {/* Step 1: Repository Input */}
        <Card className="border-border/80 shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Github className="h-4 w-4 text-foreground" />
                  1. GitHub Repository
                </CardTitle>
                <CardDescription className="text-xs">
                  Enter the public or private GitHub repository URL to build and deploy.
                </CardDescription>
              </div>
              <span className="text-[11px] font-mono text-muted-foreground">Step 1 of 3</span>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="flex-1 w-full">
                <Input
                  value={repoUrl}
                  onChange={(e) => {
                    setRepoUrl(e.target.value);
                    if (validatedData) setValidatedData(null); // reset validation if URL changes
                  }}
                  placeholder="https://github.com/username/project"
                  leftIcon={<Github className="h-4 w-4" />}
                  className="font-mono text-xs sm:text-sm h-10"
                  required
                />
              </div>
              <Button
                type="button"
                variant={validatedData ? 'secondary' : 'primary'}
                onClick={handleValidateRepo}
                isLoading={isValidating}
                leftIcon={validatedData ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : undefined}
                className="w-full sm:w-auto h-10 px-5 shrink-0 font-medium"
              >
                {validatedData ? 'Re-Validate' : 'Validate Repository'}
              </Button>
            </div>

            {/* Quick Demo Preset Chips */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap pt-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Demo Presets:</span>
              <button
                type="button"
                onClick={() => handleSelectPreset('https://github.com/example/sample-node-app')}
                className="px-2.5 py-1 rounded-md bg-muted/60 hover:bg-muted text-[11px] font-mono text-foreground border border-border/60 transition-colors"
              >
                sample-node-app (Node.js 20)
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset('https://github.com/example/fastapi-microservice')}
                className="px-2.5 py-1 rounded-md bg-muted/60 hover:bg-muted text-[11px] font-mono text-foreground border border-border/60 transition-colors"
              >
                fastapi-microservice (Python)
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset('https://github.com/example/nextjs-portfolio-web')}
                className="px-2.5 py-1 rounded-md bg-muted/60 hover:bg-muted text-[11px] font-mono text-foreground border border-border/60 transition-colors"
              >
                nextjs-portfolio-web (Next.js 14)
              </button>
            </div>

            {/* Repository Validation Success Card */}
            {validatedData && (
              <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 text-xs space-y-3 animate-fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>✓ Repository found and verified</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] uppercase font-mono font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                    {validatedData.visibility}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-[11px] pt-1">
                  <div className="p-2 rounded bg-card/70 border border-border/40">
                    <span className="text-muted-foreground text-[10px] block font-sans">Project</span>
                    <span className="font-semibold text-foreground">{validatedData.repo}</span>
                  </div>
                  <div className="p-2 rounded bg-card/70 border border-border/40">
                    <span className="text-muted-foreground text-[10px] block font-sans">Owner</span>
                    <span className="font-semibold text-foreground">{validatedData.owner}</span>
                  </div>
                  <div className="p-2 rounded bg-card/70 border border-border/40">
                    <span className="text-muted-foreground text-[10px] block font-sans">Default Branch</span>
                    <span className="font-semibold text-foreground">{validatedData.defaultBranch}</span>
                  </div>
                  <div className="p-2 rounded bg-card/70 border border-border/40">
                    <span className="text-muted-foreground text-[10px] block font-sans">CI/CD Engine</span>
                    <span className="font-semibold text-foreground">Jenkins + Helm</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Step 2: Framework Detection & Branch Selection */}
        {validatedData && (
          <Card className="border-border/80 shadow-md animate-fade-in">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-brand-500" />
                    2. Framework & Target Branch
                  </CardTitle>
                  <CardDescription className="text-xs">
                    DevDeploy automatically inspected project manifests to configure runtime containers.
                  </CardDescription>
                </div>
                <span className="text-[11px] font-mono text-muted-foreground">Step 2 of 3</span>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Framework Detection Banner */}
              <div className="p-4 rounded-xl border border-brand-500/30 bg-brand-500/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-brand-500/20 text-brand-500 shrink-0">
                    <Zap className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-foreground">
                        {validatedData.detectedFramework.name}
                      </h4>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-brand-500/20 text-brand-500 font-semibold">
                        {validatedData.detectedFramework.version}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Detected manifest: <code className="font-mono text-foreground font-semibold">{validatedData.detectedFramework.detectedFrom}</code> • Build command: <code className="font-mono text-foreground">{validatedData.detectedFramework.buildCommand}</code>
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] text-muted-foreground block font-mono">Confidence</span>
                  <span className="text-xs font-mono font-bold text-emerald-500">
                    {Math.round(validatedData.detectedFramework.confidence * 100)}% Match
                  </span>
                </div>
              </div>

              {/* Branch Selector & Environment Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <Select
                  label="Git Branch to Deploy"
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  options={validatedData.branches.map((b) => ({ value: b, label: b }))}
                  helperText="Selected branch will trigger automatic Jenkins pipeline build."
                />

                <Select
                  label="Target Kubernetes Environment"
                  value={environment}
                  onChange={(e) => setEnvironment(e.target.value as any)}
                  options={[
                    { value: 'development', label: 'Development (dev-useast1-eks)' },
                    { value: 'staging', label: 'Staging (stg-useast1-eks)' },
                    { value: 'production', label: 'Production (prod-us-east-1-eks-primary)' },
                  ]}
                  helperText="Target EKS cluster and isolated Kubernetes namespace."
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Kubernetes Deployment Configuration & Advanced Settings */}
        {validatedData && (
          <Card className="border-border/80 shadow-md animate-fade-in">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Layers className="h-4 w-4 text-purple-500" />
                    3. Kubernetes Pod Configuration
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Basic replica and port options are pre-configured. Modify if required.
                  </CardDescription>
                </div>
                <span className="text-[11px] font-mono text-muted-foreground">Step 3 of 3</span>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-left">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-foreground/80">
                      Pod Replicas (Count: {replicas})
                    </label>
                    <span className="text-[11px] font-mono text-brand-500 font-bold">{replicas} pods</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={replicas}
                    onChange={(e) => setReplicas(parseInt(e.target.value, 10))}
                    className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-brand-600"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    High-availability pod instances distributed across worker nodes.
                  </p>
                </div>

                <Input
                  label="Container Port"
                  type="number"
                  value={containerPort}
                  onChange={(e) => setContainerPort(parseInt(e.target.value, 10) || 3000)}
                  placeholder="3000"
                  helperText="Internal application listening port exposed by Dockerfile."
                />
              </div>

              {/* Expandable Advanced Configuration Toggle */}
              <div className="pt-2 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center justify-between w-full py-2 text-xs font-semibold text-foreground/80 hover:text-foreground transition-colors group"
                >
                  <span className="flex items-center gap-2">
                    <Sliders className="h-3.5 w-3.5 text-brand-500" />
                    Advanced Kubernetes Settings (Resource Limits & HPA Autoscaling)
                  </span>
                  {showAdvanced ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                {showAdvanced && (
                  <div className="space-y-4 pt-3 mt-2 border-t border-border/40 animate-fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="CPU Resource Limit"
                        value={cpu}
                        onChange={(e) => setCpu(e.target.value)}
                        placeholder="500m"
                        leftIcon={<Cpu className="h-3.5 w-3.5" />}
                        helperText="Kubernetes CPU millicores (e.g. 250m, 500m, 1000m)"
                      />

                      <Input
                        label="Memory Resource Limit"
                        value={memory}
                        onChange={(e) => setMemory(e.target.value)}
                        placeholder="512Mi"
                        leftIcon={<HardDrive className="h-3.5 w-3.5" />}
                        helperText="Kubernetes memory allocation (e.g. 256Mi, 512Mi, 1024Mi)"
                      />
                    </div>

                    {/* HPA Auto Scaling */}
                    <div className="p-3.5 rounded-lg border border-border/60 bg-muted/20 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-xs font-semibold text-foreground block">
                            Enable Horizontal Pod Autoscaling (HPA)
                          </label>
                          <p className="text-[11px] text-muted-foreground">
                            Automatically scale replica count based on real-time CPU metric thresholds.
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={hpaEnabled}
                          onChange={(e) => setHpaEnabled(e.target.checked)}
                          className="h-4 w-4 rounded border-border text-brand-600 focus:ring-brand-500 cursor-pointer"
                        />
                      </div>

                      {hpaEnabled && (
                        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-border/40 animate-fade-in">
                          <Input
                            label="Min Replicas"
                            type="number"
                            value={minReplicas}
                            onChange={(e) => setMinReplicas(parseInt(e.target.value, 10))}
                          />
                          <Input
                            label="Max Replicas"
                            type="number"
                            value={maxReplicas}
                            onChange={(e) => setMaxReplicas(parseInt(e.target.value, 10))}
                          />
                          <Input
                            label="Target CPU %"
                            type="number"
                            value={targetCpuPercent}
                            onChange={(e) => setTargetCpuPercent(parseInt(e.target.value, 10))}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Primary CTA Deploy Button */}
              <div className="pt-4 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  <span>Deployment manifests will be compiled via Helm v3</span>
                </div>

                <Button
                  type="submit"
                  variant="brand"
                  size="lg"
                  isLoading={isDeploying}
                  className="w-full sm:w-auto px-8 font-bold shadow-lg shadow-brand-500/25"
                  leftIcon={<Rocket className="h-5 w-5" />}
                >
                  🚀 Deploy Application
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </form>
    </div>
  );
}
