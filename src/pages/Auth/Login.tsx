import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Rocket, Github, ArrowRight, ShieldCheck } from 'lucide-react';

export function Login() {
  const [email, setEmail] = useState('koushil@devdeploy.io');
  const [password, setPassword] = useState('••••••••••••');
  const [isLoading, setIsLoading] = useState(false);
  const { login, loginWithGitHub } = useAuth();
  const navigate = useNavigate();

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGitHubLogin = async () => {
    setIsLoading(true);
    try {
      await loginWithGitHub();
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background antialiased relative overflow-hidden">
      {/* Subtle Background Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 items-center justify-center text-white shadow-lg shadow-brand-500/25 mb-2">
            <Rocket className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Sign in to DevDeploy</h1>
          <p className="text-xs text-muted-foreground">
            Automated GitHub-to-Kubernetes self-service delivery platform.
          </p>
        </div>

        {/* Login Box */}
        <div className="rounded-2xl border border-border/80 bg-card/90 backdrop-blur-xl p-6 sm:p-8 shadow-xl space-y-6">
          {/* GitHub OAuth Button (Visually prominent) */}
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full font-semibold border-border hover:bg-accent text-foreground gap-2.5 shadow-sm"
            onClick={handleGitHubLogin}
            isLoading={isLoading}
            leftIcon={<Github className="h-5 w-5" />}
          >
            Continue with GitHub
          </Button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-border w-full" />
            <span className="bg-card px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-mono shrink-0">
              Or sign in with email
            </span>
            <div className="border-t border-border w-full" />
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
            />

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-foreground/80">Password</label>
                <a href="#forgot" className="text-[11px] text-brand-500 hover:underline">
                  Forgot password?
                </a>
              </div>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full font-semibold"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Sign In
            </Button>
          </form>

          <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground pt-2">
            <span>Don't have an account?</span>
            <Link to="/register" className="font-semibold text-brand-500 hover:underline">
              Create account
            </Link>
          </div>
        </div>

        {/* Security Trust Footer */}
        <div className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          <span>Enterprise SSO & RBAC Enabled</span>
        </div>
      </div>
    </div>
  );
}
