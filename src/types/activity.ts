export interface AuditEvent {
  id: string;
  type: 'deployment' | 'rollback' | 'configuration' | 'cluster' | 'github' | 'security';
  title: string;
  description: string;
  actor: {
    name: string;
    email: string;
    avatarUrl?: string;
  };
  resourceType: 'deployment' | 'project' | 'environment' | 'setting';
  resourceId: string;
  resourceName: string;
  status: 'SUCCESS' | 'FAILED' | 'INFO' | 'WARNING';
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}
