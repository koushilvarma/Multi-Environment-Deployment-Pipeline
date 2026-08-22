import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Login } from '../pages/Auth/Login';
import { Register } from '../pages/Auth/Register';
import { Dashboard } from '../pages/Dashboard/Dashboard';
import { Deploy } from '../pages/Deploy/Deploy';
import { DeploymentsList } from '../pages/Deployments/DeploymentsList';
import { Home } from '../pages/Home/Home';
import { DeploymentDetail } from '../pages/DeploymentDetail/DeploymentDetail';
import { ProjectsList } from '../pages/Projects/ProjectsList';
import { ProjectDetail } from '../pages/Projects/ProjectDetail';
import { Environments } from '../pages/Environments/Environments';
import { Monitoring } from '../pages/Monitoring/Monitoring';
import { Activity } from '../pages/Activity/Activity';
import { Settings } from '../pages/Settings/Settings';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
          <span className="text-xs font-mono text-muted-foreground">Authenticating DevDeploy session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Authentication Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<Home />} />

      {/* Protected SaaS Application Routes */}
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >


        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/deploy" element={<Deploy />} />
        <Route path="/deployments" element={<DeploymentsList />} />
        <Route path="/deployments/:id" element={<DeploymentDetail />} />
        <Route path="/projects" element={<ProjectsList />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />
        <Route path="/environments" element={<Environments />} />
        <Route path="/monitoring" element={<Monitoring />} />
        <Route path="/activity" element={<Activity />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Fallback 404 Route */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
