import { User } from '../types';
import { USE_MOCK, apiClient } from './client';
import { mockBackend } from '../mock/mockServer';

export async function getCurrentUser(): Promise<User> {
  if (USE_MOCK) {
    return mockBackend.getCurrentUser();
  }
  return apiClient<User>('/auth/me');
}

export async function updateProfile(data: Partial<User>): Promise<User> {
  if (USE_MOCK) {
    return mockBackend.updateProfile(data);
  }
  return apiClient<User>('/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function connectGitHub(username?: string): Promise<User> {
  if (USE_MOCK) {
    return mockBackend.connectGitHub(username);
  }
  return apiClient<User>('/auth/github/connect', {
    method: 'POST',
    body: JSON.stringify({ username }),
  });
}

export async function disconnectGitHub(): Promise<User> {
  if (USE_MOCK) {
    return mockBackend.disconnectGitHub();
  }
  return apiClient<User>('/auth/github/disconnect', {
    method: 'POST',
  });
}
