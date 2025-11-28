// Firebase Configuration
// Replace these with your actual Firebase config values from Firebase Console
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAzxl8dKF9wrfXR1keMHRhYn4tGEpMTBqU",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "institution-app-66082.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "institution-app-66082",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "institution-app-66082.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "103159674512",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:103159674512:web:ec361ce3e289936b778a15"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
