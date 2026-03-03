'use client';

import React, { createContext, useContext, useState, ReactNode, useMemo, useCallback, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { UserProfile, UserRole } from '@/lib/types';
import { allUsers, students, teachers, admins } from '@/lib/data';
import { getStudentByStudentNumber } from '@/lib/helpers';
import { useUser, getAuth, signInWithGoogle, signOut } from '@/firebase/auth/use-user';
import { Auth, onAuthStateChanged } from 'firebase/auth';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  loginAsStudent: (studentNumber: string, password?: string) => Promise<UserProfile | null>;
  loginWithGoogle: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const auth = getAuth();

  useEffect(() => {
    if (!auth) {
        setLoading(false);
        return;
    };
    
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // Find matching user profile from our mock data
        const appUser = allUsers.find(u => u.email === firebaseUser.email);
        if (appUser && appUser.role !== 'student') {
            setUser({
                ...appUser,
                name: firebaseUser.displayName || appUser.name,
                avatarUrl: firebaseUser.photoURL || appUser.avatarUrl,
            });
        } else {
            // If a student tries to log in with Google, or an unknown user.
            signOut(auth);
            setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);


  const loginAsStudent = useCallback(async (studentNumber: string, password?: string) => {
    if (password !== '123') return null;
    const studentToLogin = getStudentByStudentNumber(studentNumber);
    if (studentToLogin) {
      setUser(studentToLogin);
      router.push('/student');
      return studentToLogin;
    }
    return null;
  }, [router]);
  
  const loginWithGoogle = useCallback(async () => {
    if (!auth) return;
    setLoading(true);
    try {
        const userCredential = await signInWithGoogle(auth);
        if (userCredential) {
            const email = userCredential.user.email;
            const teacher = teachers.find(t => t.email === email);
            const admin = admins.find(a => a.email === email);

            if(teacher) router.push('/teacher');
            else if(admin) router.push('/admin');
            else {
                // Not a registered teacher or admin
                await signOut(auth);
            }
        }
    } catch (error) {
        console.error("Google sign-in error", error);
    } finally {
        setLoading(false);
    }
  }, [auth, router]);

  const logout = useCallback(async () => {
    setLoading(true);
    if (user && user.role !== 'student' && auth) {
      await signOut(auth);
    }
    setUser(null);
    router.push('/login');
    setLoading(false);
  }, [user, auth, router]);
  
  const value = useMemo(() => ({ user, loading, loginAsStudent, loginWithGoogle, logout }), [user, loading, loginAsStudent, loginWithGoogle, logout]);

  // Auth guard
   useEffect(() => {
    if (loading) return;
    
    const isAuthPage = pathname === '/login';

    if (!user && !isAuthPage) {
      router.replace('/login');
    }
    
    if (user && isAuthPage) {
        router.replace(`/${user.role}`);
    }

  }, [user, loading, pathname, router]);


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
