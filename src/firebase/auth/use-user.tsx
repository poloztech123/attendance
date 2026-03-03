'use client';
import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  getAuth as getFirebaseAuth,
  User,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as signOutFirebase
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

export const signInWithGoogle = (auth: import('firebase/auth').Auth) => {
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider);
};

export const signOut = (auth: import('firebase/auth').Auth) => {
  return signOutFirebase(auth);
};
