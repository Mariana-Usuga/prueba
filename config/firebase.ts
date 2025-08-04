import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBixW-_TCdEyEAhqBmOQKGvXCCY-of2bBQ",
  authDomain: "quickfyre98-467100.firebaseapp.com",
  projectId: "quickfyre98-467100",
  storageBucket: "quickfyre98-467100.firebasestorage.app",
  messagingSenderId: "665642213016",
  appId: "1:665642213016:web:b7d9e7157a41beaa25baed"
};

// Initialize Firebase (check if already initialized to prevent duplicate app error)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Storage
export const storage = getStorage(app);

// Initialize Auth
export const auth = getAuth(app);

export default app;