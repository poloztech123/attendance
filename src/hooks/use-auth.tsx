'use client';

import React, { createContext, useContext, useState, ReactNode, useMemo, useCallback, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { UserProfile, UserRole } from '@/lib/types';
import { students, teachers, admins } from '@/lib/data';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (role: UserRole, identifier: string, password?: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const login = useCallback(async (role: UserRole, identifier: string, password?: string): Promise<boolean> => {
    setLoading(true);
    
    if (password !== '123') {
        setLoading(false);
        return false;
    }

    let userToLogin: UserProfile | undefined;

    if (role === 'student') {
        userToLogin = students.find(s => s.studentNumber === identifier);
    } else if (role === 'teacher') {
        userToLogin = teachers.find(t => t.email === identifier);
    } else if (role === 'admin') {
        userToLogin = admins.find(a => a.email === identifier);
    }

    if (userToLogin) {
      setUser(userToLogin);
      router.push(`/${userToLogin.role}`);
      setLoading(false);
      return true;
    }
    
    setLoading(false);
    return false;
  }, [router]);
  
  const logout = useCallback(() => {
    setUser(null);
    router.push('/login');
  }, [router]);
  
  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);

   useEffect(() => {
    const isAuthPage = pathname === '/login';

    if (!user && !isAuthPage) {
      router.replace('/login');
    }
    
    if (user && isAuthPage) {
        router.replace(`/${user.role}`);
    }

  }, [user, pathname, router]);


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
