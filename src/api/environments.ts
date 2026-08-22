import { Environment } from '../types';
import { USE_MOCK, apiClient } from './client';
import { mockBackend } from '../mock/mockServer';

export async function getEnvironments(): Promise<Environment[]> {
  if (USE_MOCK) {
    return mockBackend.getEnvironments();
  }
  return apiClient<Environment[]>('/environments');
}
