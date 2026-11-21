import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

/**
 * Public Firebase Web Configuration.
 * Connected to recurva-website.
 * Public by design per Firebase architecture; Security Rules enforce all authorization.
 * NEVER put service accounts or secret keys here.
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyBwb3rGyfOKd0BOgovjSY2mPqSlq3U9J0I',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'recurva-website.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'recurva-website',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'recurva-website.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '15369744059',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:15369744059:web:722fc5b0de487edabec39e',
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);

// Connect to local emulators only when explicitly enabled
if (import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true') {
  try {
    const host = window.location.hostname || 'localhost';
    connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
    connectFirestoreEmulator(db, host, 8080);
    connectStorageEmulator(storage, host, 9199);
    connectFunctionsEmulator(functions, host, 5001);
  } catch {
    // Ignore already connected warnings during HMR
  }
}
