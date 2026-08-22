import { SystemMetrics, TimeRange } from '../types';
import { USE_MOCK, apiClient } from './client';
import { mockBackend } from '../mock/mockServer';

export async function getProjectMetrics(
  projectId?: string,
  timeRange: TimeRange = '1h'
): Promise<SystemMetrics> {
  if (USE_MOCK) {
    return mockBackend.getMetrics(projectId, timeRange);
  }
  const query = new URLSearchParams({ timeRange });
  if (projectId) query.append('projectId', projectId);
  return apiClient<SystemMetrics>(`/monitoring/metrics?${query.toString()}`);
}
