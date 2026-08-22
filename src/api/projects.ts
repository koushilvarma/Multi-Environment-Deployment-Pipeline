import { Project } from '../types';
import { USE_MOCK, apiClient } from './client';
import { mockBackend } from '../mock/mockServer';

export async function getProjects(): Promise<Project[]> {
  if (USE_MOCK) {
    return mockBackend.getProjects();
  }
  return apiClient<Project[]>('/projects');
}

export async function getProject(id: string): Promise<Project> {
  if (USE_MOCK) {
    return mockBackend.getProject(id);
  }
  return apiClient<Project>(`/projects/${id}`);
}
