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
  const [isLoading, setIsLoading] = useState(false); // Start with false - no loading state

  // Disabled auth check on mount - can be re-enabled later
  // useEffect(() => {
  //   checkAuth();
  // }, []);

  const checkAuth = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('/auth/me');
      if (response.data && response.data.user) {
        setUser(response.data.user);
      } else if (response.data) {
        setUser(response.data);
      }
    } catch (error) {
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
      
      if (response.data && response.data.user) {
        setUser(response.data.user);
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
    // In development mode (no user), grant all roles
    if (!user) return true;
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
