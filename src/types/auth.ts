export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  githubConnected: boolean;
  githubUsername?: string;
  githubAvatarUrl?: string;
  role: 'admin' | 'developer' | 'viewer';
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
