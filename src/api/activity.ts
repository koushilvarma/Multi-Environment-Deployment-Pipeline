import { AuditEvent, NotificationItem } from '../types';
import { USE_MOCK, apiClient } from './client';
import { mockBackend } from '../mock/mockServer';

export async function getActivity(): Promise<AuditEvent[]> {
  if (USE_MOCK) {
    return mockBackend.getActivity();
  }
  return apiClient<AuditEvent[]>('/activity');
}

export async function getNotifications(): Promise<NotificationItem[]> {
  if (USE_MOCK) {
    return mockBackend.getNotifications();
  }
  return apiClient<NotificationItem[]>('/notifications');
}

export async function markNotificationRead(id: string): Promise<void> {
  if (USE_MOCK) {
    return mockBackend.markNotificationRead(id);
  }
  return apiClient<void>(`/notifications/${id}/read`, { method: 'POST' });
}

export async function markAllNotificationsRead(): Promise<void> {
  if (USE_MOCK) {
    return mockBackend.markAllNotificationsRead();
  }
  return apiClient<void>('/notifications/read-all', { method: 'POST' });
}
