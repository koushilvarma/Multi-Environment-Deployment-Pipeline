// src/pages/Home/Home.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Rocket } from 'lucide-react';

export function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 text-foreground p-4 relative overflow-hidden">
      {/* Subtle animated background glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="z-10 text-center space-y-6 max-w-2xl">
        <div className="inline-flex h-14 w-14 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 items-center justify-center text-white shadow-lg shadow-brand-500/25 mb-2">
          <Rocket className="h-7 w-7" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white">
          Deploy Anywhere, Instantly
        </h1>
        <p className="text-lg text-gray-300 max-w-md mx-auto">
          DevDeploy automates the full GitHub → Jenkins → Docker → Helm → Kubernetes workflow with a single click.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
          <Button
            variant="primary"
            size="lg"
            className="w-48 font-semibold"
            as={Link}
            to="/login"
          >
            Sign In
          </Button>
          <Button
            variant="secondary"
            size="lg"
            className="w-48 font-semibold"
            as={Link}
            to="/dashboard"
          >
            Explore Demo
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Home;
