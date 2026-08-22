import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types';
import * as authApi from '../api/auth';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  loginWithGitHub: () => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => Promise<void>;
  connectGitHub: (username?: string) => Promise<void>;
  disconnectGitHub: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadUser() {
      try {
        const currentUser = await authApi.getCurrentUser();
        setUser(currentUser);
      } catch (err) {
        console.error('Failed to load user', err);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }
    loadUser();
  }, []);

  const login = async (email: string) => {
    setIsLoading(true);
    // Simulate login
    localStorage.setItem('devdeploy_token', 'mock_jwt_token_sample');
    const u = await authApi.getCurrentUser();
    setUser({ ...u, email });
    setIsLoading(false);
  };

  const loginWithGitHub = async () => {
    setIsLoading(true);
    localStorage.setItem('devdeploy_token', 'mock_jwt_token_github');
    const u = await authApi.connectGitHub('koushilvarma');
    setUser(u);
    setIsLoading(false);
  };

  const logout = () => {
    localStorage.removeItem('devdeploy_token');
    setUser(null);
  };

  const updateUser = async (data: Partial<User>) => {
    const updated = await authApi.updateProfile(data);
    setUser(updated);
  };

  const connectGitHub = async (username?: string) => {
    const updated = await authApi.connectGitHub(username);
    setUser(updated);
  };

  const disconnectGitHub = async () => {
    const updated = await authApi.disconnectGitHub();
    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        loginWithGitHub,
        logout,
        updateUser,
        connectGitHub,
        disconnectGitHub,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
