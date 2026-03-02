'use client';

import React, { createContext, useContext, useState, ReactNode, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { UserProfile, UserRole } from '@/lib/types';
import { allUsers } from '@/lib/data';

interface AuthContextType {
  user: UserProfile | null;
  usersByRole: (role: UserRole) => UserProfile[];
  login: (userId: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const router = useRouter();

  const usersByRole = useCallback((role: UserRole) => {
    return allUsers.filter(u => u.role === role);
  }, []);

  const login = useCallback((userId: string) => {
    const userToLogin = allUsers.find(u => u.id === userId);
    if (userToLogin) {
      setUser(userToLogin);
      router.push(`/${userToLogin.role}`);
    }
  }, [router]);

  const logout = useCallback(() => {
    setUser(null);
    router.push('/login');
  }, [router]);
  
  const value = useMemo(() => ({ user, usersByRole, login, logout }), [user, usersByRole, login, logout]);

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
