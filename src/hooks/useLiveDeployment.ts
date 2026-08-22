import { useState, useEffect, useCallback } from 'react';
import { Deployment, LogEntry } from '../types';
import * as deploymentsApi from '../api/deployments';
import { liveDeploymentEngine } from '../mock/liveDeployer';
import { USE_MOCK } from '../api/client';

export function useLiveDeployment(deploymentId: string | undefined) {
  const [deployment, setDeployment] = useState<Deployment | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDeployment = useCallback(async () => {
    if (!deploymentId) return;
    try {
      setIsLoading(true);
      const [depData, initialLogs] = await Promise.all([
        deploymentsApi.getDeployment(deploymentId),
        deploymentsApi.getDeploymentLogs(deploymentId),
      ]);
      setDeployment(depData);
      setLogs(initialLogs);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load deployment');
    } finally {
      setIsLoading(false);
    }
  }, [deploymentId]);

  useEffect(() => {
    fetchDeployment();
  }, [fetchDeployment]);

  // Real-time subscription to mock or polling
  useEffect(() => {
    if (!deploymentId) return;

    if (USE_MOCK) {
      // Direct live subscription to engine
      const unsubDep = liveDeploymentEngine.subscribeDeployments((updatedDep) => {
        if (updatedDep.id === deploymentId) {
          setDeployment({ ...updatedDep });
        }
      });

      const unsubLog = liveDeploymentEngine.subscribeLogs((event) => {
        if (event.deploymentId === deploymentId) {
          setLogs((prev) => [...prev, event.log]);
        }
      });

      return () => {
        unsubDep();
        unsubLog();
      };
    } else {
      // Polling fallback when running against real REST backend if WebSockets/SSE not present
      const interval = setInterval(async () => {
        if (deployment?.status === 'RUNNING' || deployment?.status === 'FAILED' || deployment?.status === 'CANCELLED') {
          return;
        }
        try {
          const [updatedDep, updatedLogs] = await Promise.all([
            deploymentsApi.getDeployment(deploymentId),
            deploymentsApi.getDeploymentLogs(deploymentId),
          ]);
          setDeployment(updatedDep);
          setLogs(updatedLogs);
        } catch (e) {
          console.error('Polling error', e);
        }
      }, 2500);

      return () => clearInterval(interval);
    }
  }, [deploymentId, deployment?.status]);

  return {
    deployment,
    logs,
    isLoading,
    error,
    refetch: fetchDeployment,
  };
}
