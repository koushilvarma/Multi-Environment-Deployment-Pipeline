import { FrameworkDetectionResult } from '../types';
import { USE_MOCK, apiClient } from './client';
import { mockBackend } from '../mock/mockServer';

export interface RepoValidationResponse {
  valid: boolean;
  owner: string;
  repo: string;
  defaultBranch: string;
  branches: string[];
  visibility: 'public' | 'private';
  detectedFramework: FrameworkDetectionResult;
}

export async function validateRepository(repositoryUrl: string): Promise<RepoValidationResponse> {
  if (USE_MOCK) {
    return mockBackend.validateRepository(repositoryUrl);
  }
  return apiClient<RepoValidationResponse>('/github/validate', {
    method: 'POST',
    body: JSON.stringify({ repositoryUrl }),
  });
}

export async function getBranches(repositoryUrl: string): Promise<string[]> {
  if (USE_MOCK) {
    const data = await mockBackend.validateRepository(repositoryUrl);
    return data.branches;
  }
  return apiClient<string[]>(`/github/branches?url=${encodeURIComponent(repositoryUrl)}`);
}
