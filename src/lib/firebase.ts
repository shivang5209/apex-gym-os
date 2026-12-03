import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { Auth, connectAuthEmulator, getAuth } from 'firebase/auth';
import {
  Firestore,
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const useEmulators = import.meta.env.VITE_USE_EMULATORS === 'true';

export const isFirebaseConfigured = Boolean(
  (firebaseConfig.apiKey && firebaseConfig.projectId) || useEmulators
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  const effectiveConfig = useEmulators && !firebaseConfig.projectId
    ? {
        apiKey: 'demo-api-key',
        authDomain: 'demo-apex-gym.firebaseapp.com',
        projectId: 'demo-apex-gym',
        appId: '1:123456:web:demo',
      }
    : firebaseConfig;

  app = getApps().length ? getApps()[0] : initializeApp(effectiveConfig);
  auth = getAuth(app);
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });

  if (useEmulators) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
}

/**
 * Creates or reuses a secondary Firebase App instance so the Owner can
 * provision a new Trainer Auth account without signing out the Owner session.
 */
export function getSecondaryAuth(): Auth | null {
  if (!app) return null;
  const secondary =
    getApps().find((a) => a.name === 'secondary-trainer-provisioner') ??
    initializeApp(app.options, 'secondary-trainer-provisioner');
  const secondaryAuth = getAuth(secondary);
  if (useEmulators) {
    connectAuthEmulator(secondaryAuth, 'http://127.0.0.1:9099', {
      disableWarnings: true,
    });
  }
  return secondaryAuth;
}

export { app, auth, db };
