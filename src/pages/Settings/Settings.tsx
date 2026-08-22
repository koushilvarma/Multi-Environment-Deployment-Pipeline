import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { 
  User, 
  Github, 
  Sliders, 
  Bell, 
  ShieldCheck, 
  Sun, 
  Moon, 
  Monitor, 
  CheckCircle2, 
  Key, 
  ExternalLink 
} from 'lucide-react';
import { cn } from '../../utils/cn';

export function Settings() {
  const { user, updateUser, connectGitHub, disconnectGitHub } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useNotifications();

  const [name, setName] = useState(user?.name || 'Koushil Varma');
  const [email, setEmail] = useState(user?.email || 'koushil@devdeploy.io');
  const [defaultEnv, setDefaultEnv] = useState('development');
  const [defaultReplicas, setDefaultReplicas] = useState(2);
  const [defaultCpu, setDefaultCpu] = useState('500m');
  const [defaultMem, setDefaultMem] = useState('512Mi');

  const [notifySuccess, setNotifySuccess] = useState(true);
  const [notifyFailure, setNotifyFailure] = useState(true);
  const [notifyDegraded, setNotifyDegraded] = useState(true);

  const [isSaving, setIsSaving] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      await updateUser({ name, email });
      toast({
        title: 'Profile Updated',
        message: 'Account preferences saved successfully.',
        type: 'success',
      });
    } catch (err: any) {
      toast({
        title: 'Failed to update',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleGitHub = async () => {
    try {
      if (user?.githubConnected) {
        await disconnectGitHub();
        toast({ title: 'GitHub Disconnected', message: 'Unlinked GitHub account.', type: 'info' });
      } else {
        await connectGitHub('koushilvarma');
        toast({ title: 'GitHub Connected', message: 'Linked @koushilvarma with DevDeploy.', type: 'success' });
      }
    } catch (err: any) {
      toast({ title: 'Error', message: err.message, type: 'error' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Platform Settings"
        description="Manage your account profile, GitHub integrations, deployment defaults, and notification preferences."
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Settings' },
        ]}
      />

      <div className="space-y-6">
        {/* Section 1: Account Profile */}
        <Card className="border-border/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <User className="h-4 w-4 text-brand-500" />
              Account Profile
            </CardTitle>
            <CardDescription className="text-xs">Your personal DevOps identity on this organization</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg">
              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button type="submit" variant="primary" size="sm" isLoading={isSaving}>
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Section 2: GitHub Integration (Section 7 in spec) */}
        <Card className="border-border/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Github className="h-4 w-4 text-foreground" />
              GitHub Integration
            </CardTitle>
            <CardDescription className="text-xs">
              Connect your GitHub account to enable automatic webhook triggers and repository builds.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-xl border border-border/80 bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-card border border-border text-foreground">
                  <Github className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-foreground">
                      {user?.githubConnected ? `@${user.githubUsername || 'koushilvarma'}` : 'GitHub Not Connected'}
                    </span>
                    {user?.githubConnected && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        Connected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {user?.githubConnected
                      ? 'Private and public repositories accessible for Jenkins pipelines.'
                      : 'Connect your GitHub account to deploy private repositories.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant={user?.githubConnected ? 'outline' : 'primary'}
                  size="sm"
                  onClick={handleToggleGitHub}
                >
                  {user?.githubConnected ? 'Disconnect GitHub' : 'Connect GitHub'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 3: Deployment Defaults */}
        <Card className="border-border/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Sliders className="h-4 w-4 text-purple-500" />
              Deployment Defaults
            </CardTitle>
            <CardDescription className="text-xs">Pre-filled settings when creating new applications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
              <Select
                label="Default Environment"
                value={defaultEnv}
                onChange={(e) => setDefaultEnv(e.target.value)}
                options={[
                  { value: 'development', label: 'Development' },
                  { value: 'staging', label: 'Staging' },
                  { value: 'production', label: 'Production' },
                ]}
              />

              <Input
                label="Default Replicas"
                type="number"
                value={defaultReplicas}
                onChange={(e) => setDefaultReplicas(parseInt(e.target.value, 10))}
              />

              <Input
                label="Default CPU Limit"
                value={defaultCpu}
                onChange={(e) => setDefaultCpu(e.target.value)}
              />

              <Input
                label="Default Memory Limit"
                value={defaultMem}
                onChange={(e) => setDefaultMem(e.target.value)}
              />
            </div>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => toast({ title: 'Saved', message: 'Deployment defaults updated.', type: 'success' })}
            >
              Save Defaults
            </Button>
          </CardContent>
        </Card>

        {/* Section 4: Notification Preferences */}
        <Card className="border-border/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Bell className="h-4 w-4 text-amber-500" />
              Notification Center
            </CardTitle>
            <CardDescription className="text-xs">Choose which deployment events trigger live alerts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <label className="flex items-center justify-between p-3 rounded-lg border border-border/60 hover:bg-muted/20 cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-foreground block">Deployment Successful</span>
                <span className="text-[11px] text-muted-foreground">Notify when rollouts complete and health probes pass.</span>
              </div>
              <input
                type="checkbox"
                checked={notifySuccess}
                onChange={(e) => setNotifySuccess(e.target.checked)}
                className="h-4 w-4 rounded border-border text-brand-600 focus:ring-brand-500"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-lg border border-border/60 hover:bg-muted/20 cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-foreground block">Deployment Failed</span>
                <span className="text-[11px] text-muted-foreground">Notify immediately if build, tests, or rollouts fail.</span>
              </div>
              <input
                type="checkbox"
                checked={notifyFailure}
                onChange={(e) => setNotifyFailure(e.target.checked)}
                className="h-4 w-4 rounded border-border text-brand-600 focus:ring-brand-500"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-lg border border-border/60 hover:bg-muted/20 cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-foreground block">Application Health Degraded</span>
                <span className="text-[11px] text-muted-foreground">Alert if pod crashes or replica thresholds degrade.</span>
              </div>
              <input
                type="checkbox"
                checked={notifyDegraded}
                onChange={(e) => setNotifyDegraded(e.target.checked)}
                className="h-4 w-4 rounded border-border text-brand-600 focus:ring-brand-500"
              />
            </label>
          </CardContent>
        </Card>

        {/* Section 5: Appearance Theme */}
        <Card className="border-border/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Sun className="h-4 w-4 text-amber-400" />
              Appearance & Theme
            </CardTitle>
            <CardDescription className="text-xs">Customize the interface appearance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3 max-w-md">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={cn(
                  'flex flex-col items-center justify-center p-4 rounded-xl border transition-all text-xs font-semibold gap-2',
                  theme === 'dark'
                    ? 'border-brand-500 bg-brand-500/10 text-brand-500 ring-2 ring-brand-500/20'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                )}
              >
                <Moon className="h-5 w-5" />
                <span>Dark Mode</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('light')}
                className={cn(
                  'flex flex-col items-center justify-center p-4 rounded-xl border transition-all text-xs font-semibold gap-2',
                  theme === 'light'
                    ? 'border-brand-500 bg-brand-500/10 text-brand-500 ring-2 ring-brand-500/20'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                )}
              >
                <Sun className="h-5 w-5" />
                <span>Light Mode</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('system')}
                className={cn(
                  'flex flex-col items-center justify-center p-4 rounded-xl border transition-all text-xs font-semibold gap-2',
                  theme === 'system'
                    ? 'border-brand-500 bg-brand-500/10 text-brand-500 ring-2 ring-brand-500/20'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                )}
              >
                <Monitor className="h-5 w-5" />
                <span>System Sync</span>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Section 6: Security & API Keys */}
        <Card className="border-border/80 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Security & API Access Tokens
            </CardTitle>
            <CardDescription className="text-xs">Programmatic API tokens for CI/CD integrations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 rounded-lg border border-border/60 bg-muted/20 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <Key className="h-4 w-4 text-muted-foreground" />
                <span>devdeploy_pat_9a4f••••••••••••••</span>
              </div>
              <span className="text-[11px] text-muted-foreground">Active (Expires in 90 days)</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
