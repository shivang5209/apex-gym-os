import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
import { AppUser } from '../types/models';

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUpOwner: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setLoading(false);
      return;
    }

    const firestore = db;
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }
      const snap = await getDoc(doc(firestore, 'users', fbUser.uid));
      if (snap.exists()) {
        setUser(snap.data() as AppUser);
      } else {
        setUser({
          uid: fbUser.uid,
          email: fbUser.email || '',
          name: fbUser.displayName || 'Owner',
          role: 'owner',
        });
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase configuration is missing. Please check .env.local or deployment secrets.');
    }
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUpOwner = async (name: string, email: string, password: string) => {
    if (!isFirebaseConfigured || !auth || !db) {
      throw new Error('Firebase configuration is missing. Please check .env.local or deployment secrets.');
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const profile: AppUser = {
      uid: cred.user.uid,
      email,
      name,
      role: 'owner',
    };
    await setDoc(doc(db, 'users', cred.user.uid), profile);
    setUser(profile);
  };

  const signOut = async () => {
    if (isFirebaseConfigured && auth) {
      await firebaseSignOut(auth);
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUpOwner,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
