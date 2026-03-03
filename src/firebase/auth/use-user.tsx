'use client';
import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  getAuth as getFirebaseAuth,
  User,
} from 'firebase/auth';
import { initializeFirebase } from '../index';

export const getAuth = () => {
  return getFirebaseAuth(initializeFirebase().app);
};

export const useUser = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const auth = getAuth();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  return { user, loading };
};
