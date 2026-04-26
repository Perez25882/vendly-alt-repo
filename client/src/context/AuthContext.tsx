'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import api from '../lib/api';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'owner' | 'client' | 'reseller';
  avatar?: string;
  isVerified: boolean;
  googleId?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  googleAuth: (data: any) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // On mount, check if we have an access token or try to refresh
    const initAuth = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          // Attempt silent refresh
          const refreshRes = await axios.post(`${api.defaults.baseURL}/auth/refresh`, {}, { withCredentials: true });
          const { accessToken } = refreshRes.data.data;
          localStorage.setItem('accessToken', accessToken);
        }

        // Fetch user profile
        const userRes = await api.get('/auth/me');
        setUser(userRes.data.data.user);
      } catch (error: any) {
        if (error.response?.status !== 401) {
          console.error('Auth init failed:', error);
        }
        localStorage.removeItem('accessToken');
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (credentials: any) => {
    const res = await api.post('/auth/login', credentials);
    const { user, accessToken } = res.data.data;
    localStorage.setItem('accessToken', accessToken);
    setUser(user);
    
    if (user.role === 'owner') router.push('/dashboard/owner');
    else if (user.role === 'client') router.push('/dashboard/client');
    else if (user.role === 'reseller') router.push('/dashboard/reseller');
  };

  const register = async (data: any) => {
    const res = await api.post('/auth/register', data);
    const { user, accessToken } = res.data.data;
    localStorage.setItem('accessToken', accessToken);
    setUser(user);
    
    if (user.role === 'client') router.push('/onboarding');
    else if (user.role === 'reseller') router.push('/dashboard/reseller');
  };

  const googleAuth = async (data: any) => {
    const res = await api.post('/auth/google', data);
    const { user, accessToken } = res.data.data;
    localStorage.setItem('accessToken', accessToken);
    setUser(user);
    
    if (user.role === 'owner') router.push('/dashboard/owner');
    else if (user.role === 'client') router.push('/dashboard/client');
    else if (user.role === 'reseller') router.push('/dashboard/reseller');
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('accessToken');
      setUser(null);
      router.push('/auth/login');
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      register,
      googleAuth,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
