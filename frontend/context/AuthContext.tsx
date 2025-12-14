'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from '../lib/axios';

// User roles matching backend SystemRole enum
export type UserRole = 
  | 'department employee'
  | 'department head'
  | 'HR Manager'
  | 'HR Employee'
  | 'Payroll Specialist'
  | 'Payroll Manager'
  | 'System Admin'
  | 'Legal & Policy Admin'
  | 'Recruiter'
  | 'Finance Staff'
  | 'Job Candidate'
  | 'HR Admin';

export interface User {
  id: string;
  nationalId: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  workEmail?: string;
  personalEmail?: string;
  roles: UserRole[];
  permissions?: string[];
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (identifier: string, password: string, identifierType?: 'workEmail' | 'personalEmail' | 'nationalId') => Promise<void>;
  logout: () => Promise<void>;
  // Role checking helpers
  hasRole: (role: UserRole) => boolean;
  hasAnyRole: (roles: UserRole[]) => boolean;
  isHRManager: () => boolean;
  isHREmployee: () => boolean;
  isCandidate: () => boolean;
  isRecruiter: () => boolean;
  isSystemAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Start with true while checking auth

  // Check authentication on mount to restore session
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    setIsLoading(true);
    try {
      // Only check auth if we have a token
      const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      
      const response = await axios.get('/auth/me');
      if (response.data && response.data.user) {
        setUser(response.data.user);
        console.log('Auth check successful:', response.data.user.firstName);
      } else if (response.data) {
        setUser(response.data);
        console.log('Auth check successful');
      }
    } catch (error: any) {
      console.warn('Auth check failed:', error.response?.status);
      // If token is invalid, clear it
      if (error.response?.status === 401) {
        localStorage.removeItem('authToken');
      }
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (
    identifier: string, 
    password: string, 
    identifierType: 'workEmail' | 'personalEmail' | 'nationalId' = 'workEmail'
  ) => {
    try {
      const payload = {
        [identifierType]: identifier,
        password,
      };
      
      const response = await axios.post('/auth/login', payload);
      
      // Store the JWT token in localStorage
      if (response.data && response.data.access_token) {
        localStorage.setItem('authToken', response.data.access_token);
        console.log('Token stored successfully');
      }
      
      // Set user data from response
      if (response.data && response.data.user) {
        setUser(response.data.user);
        console.log('User logged in:', response.data.user.firstName, response.data.user.lastName);
        console.log('User roles:', response.data.user.roles);
      }
    } catch (error: any) {
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        throw new Error('Unable to connect to server. Please ensure the backend is running on port 3000.');
      }
      throw new Error(error.response?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  const logout = async () => {
    try {
      await axios.post('/auth/logout');
    } catch (error) {
      // Ignore errors on logout
    } finally {
      setUser(null);
      // Clear any stored tokens
      if (typeof window !== 'undefined') {
        localStorage.removeItem('authToken');
      }
    }
  };

  // Role checking helpers
  const hasRole = (role: UserRole): boolean => {
    if (!user) return false;
    return user?.roles?.includes(role) ?? false;
  };

  const hasAnyRole = (roles: UserRole[]): boolean => {
    return roles.some(role => hasRole(role));
  };

  const isHRManager = (): boolean => hasRole('HR Manager');
  const isHREmployee = (): boolean => hasRole('HR Employee');
  const isCandidate = (): boolean => hasRole('Job Candidate');
  const isRecruiter = (): boolean => hasRole('Recruiter');
  const isSystemAdmin = (): boolean => hasRole('System Admin');

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    hasRole,
    hasAnyRole,
    isHRManager,
    isHREmployee,
    isCandidate,
    isRecruiter,
    isSystemAdmin,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
