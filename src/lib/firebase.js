// src/lib/firebase.js
// Vite + React + Firebase v9 modular

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Konfigurasi dibaca dari .env (HARUS pakai prefix VITE_)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Cegah inisialisasi ganda saat HMR/development
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Service instances
const auth = getAuth(app);
const db = getFirestore(app);

// Persistensi session: tetap login di localStorage
// (Jika ingin session-only: gunakan browserSessionPersistence)
setPersistence(auth, browserLocalPersistence).catch(() => {
  // noop: biarkan silent jika di environment non-browser/test
});

export { app, auth, db };
