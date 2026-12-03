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

const DEMO_AUTH_KEY = 'apex_gym_demo_user';

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  isDemoMode: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUpOwner: (name: string, email: string, password: string) => Promise<void>;
  signInDemo: (role: 'owner' | 'trainer', trainerId?: string, name?: string) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      try {
        const saved = localStorage.getItem(DEMO_AUTH_KEY);
        if (saved) setUser(JSON.parse(saved) as AppUser);
      } catch {
        // ignore
      }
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
      const normalized = email.trim().toLowerCase();
      if (normalized === 'owner@apexgym.io') {
        signInDemo('owner');
        return;
      }
      try {
        const raw = localStorage.getItem('apex_gym_os_demo_v1');
        if (raw) {
          const parsed = JSON.parse(raw) as {
            trainers?: Array<{ id: string; email: string; name: string }>;
          };
          const matched = parsed.trainers?.find(
            (t) => t.email.toLowerCase() === normalized
          );
          if (matched) {
            signInDemo('trainer', matched.id, matched.name);
            return;
          }
        }
      } catch {
        // fall through to error
      }
      throw new Error(
        'In Demo Mode, use owner@apexgym.io, a trainer email (e.g. marcus@apexgym.io), or the Quick Demo Access buttons.'
      );
    }
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUpOwner = async (name: string, email: string, password: string) => {
    if (!isFirebaseConfigured || !auth || !db) {
      const demoOwner: AppUser = {
        uid: 'demo-owner',
        email,
        name,
        role: 'owner',
      };
      localStorage.setItem(DEMO_AUTH_KEY, JSON.stringify(demoOwner));
      setUser(demoOwner);
      return;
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

  const signInDemo = (
    role: 'owner' | 'trainer',
    trainerId = 'tr-1',
    name?: string
  ) => {
    const demoUser: AppUser =
      role === 'owner'
        ? {
            uid: 'demo-owner',
            email: 'owner@apexgym.io',
            name: name || 'Alex Rivera (Owner)',
            role: 'owner',
          }
        : {
            uid: 'demo-trainer-1',
            email: 'marcus@apexgym.io',
            name: name || 'Marcus Vance',
            role: 'trainer',
            trainerId,
          };
    localStorage.setItem(DEMO_AUTH_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
  };

  const signOut = async () => {
    if (isFirebaseConfigured && auth) {
      await firebaseSignOut(auth);
    }
    localStorage.removeItem(DEMO_AUTH_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode: !isFirebaseConfigured,
        signIn,
        signUpOwner,
        signInDemo,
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
