import { Deployment, CreateDeploymentRequest, LogEntry } from '../types';
import { USE_MOCK, apiClient } from './client';
import { mockBackend } from '../mock/mockServer';
import { liveDeploymentEngine } from '../mock/liveDeployer';

export async function getDeployments(): Promise<Deployment[]> {
  if (USE_MOCK) {
    return mockBackend.getDeployments();
  }
  return apiClient<Deployment[]>('/deployments');
}

export async function getDeployment(id: string): Promise<Deployment> {
  if (USE_MOCK) {
    return mockBackend.getDeployment(id);
  }
  return apiClient<Deployment>(`/deployments/${id}`);
}

export async function createDeployment(
  data: CreateDeploymentRequest
): Promise<{ deploymentId: string; status: string; deployment: Deployment }> {
  if (USE_MOCK) {
    return mockBackend.createDeployment(data);
  }
  return apiClient<{ deploymentId: string; status: string; deployment: Deployment }>('/deployments', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function cancelDeployment(id: string): Promise<Deployment> {
  if (USE_MOCK) {
    return mockBackend.cancelDeployment(id);
  }
  return apiClient<Deployment>(`/deployments/${id}/cancel`, {
    method: 'POST',
  });
}

export async function redeploy(id: string): Promise<{ deploymentId: string; status: string; deployment: Deployment }> {
  if (USE_MOCK) {
    return mockBackend.redeploy(id);
  }
  return apiClient<{ deploymentId: string; status: string; deployment: Deployment }>(`/deployments/${id}/redeploy`, {
    method: 'POST',
  });
}

export async function rollback(id: string): Promise<{ deploymentId: string; status: string; deployment: Deployment }> {
  if (USE_MOCK) {
    return mockBackend.rollback(id);
  }
  return apiClient<{ deploymentId: string; status: string; deployment: Deployment }>(`/deployments/${id}/rollback`, {
    method: 'POST',
  });
}

export async function getDeploymentLogs(deploymentId: string): Promise<LogEntry[]> {
  if (USE_MOCK) {
    return liveDeploymentEngine.getLogs(deploymentId);
  }
  return apiClient<LogEntry[]>(`/deployments/${deploymentId}/logs`);
}
