import { PlatformHealth } from '../types';
import { USE_MOCK, apiClient } from './client';
import { mockBackend } from '../mock/mockServer';

export async function getPlatformHealth(): Promise<PlatformHealth> {
  if (USE_MOCK) {
    return mockBackend.getPlatformHealth();
  }
  return apiClient<PlatformHealth>('/system/health');
}
