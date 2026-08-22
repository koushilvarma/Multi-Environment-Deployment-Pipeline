import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Rocket, Github, ArrowRight } from 'lucide-react';

export function Register() {
  const [name, setName] = useState('Koushil Varma');
  const [email, setEmail] = useState('koushil@devdeploy.io');
  const [password, setPassword] = useState('SecretPass123!');
  const [confirmPassword, setConfirmPassword] = useState('SecretPass123!');
  const [isLoading, setIsLoading] = useState(false);
  const { login, loginWithGitHub } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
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

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background antialiased relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 items-center justify-center text-white shadow-lg shadow-brand-500/25 mb-2">
            <Rocket className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Create your account</h1>
          <p className="text-xs text-muted-foreground">
            Get started with self-service Kubernetes deployments.
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/90 backdrop-blur-xl p-6 sm:p-8 shadow-xl space-y-6">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full font-semibold border-border hover:bg-accent text-foreground gap-2.5 shadow-sm"
            onClick={async () => {
              await loginWithGitHub();
              navigate('/dashboard');
            }}
            leftIcon={<Github className="h-5 w-5" />}
          >
            Sign up with GitHub
          </Button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-border w-full" />
            <span className="bg-card px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-mono shrink-0">
              Or register with email
            </span>
            <div className="border-t border-border w-full" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Koushil Varma"
              required
            />

            <Input
              label="Work Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="koushil@company.com"
              required
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              required
            />

            <Input
              label="Confirm Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full font-semibold mt-2"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Create Free Account
            </Button>
          </form>

          <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground pt-2">
            <span>Already have an account?</span>
            <Link to="/login" className="font-semibold text-brand-500 hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
