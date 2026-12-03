// Firebase client initialization and fallback helpers
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  signInWithPopup, 
  signInAnonymously,
  GoogleAuthProvider, 
  sendPasswordResetEmail,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  onAuthStateChanged
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  onSnapshot,
  limit,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  increment
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCTn0_dahqo5Kj6NO5aWnRj5cael8qRCMc",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "zyren-store.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "zyren-store",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "zyren-store.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "173673838818",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:173673838818:web:546ceac2d1d05916ef86bb",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-F2CDQD6460",
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey.length > 5 &&
  firebaseConfig.projectId
);

let app = null;
let auth = null;
let db = null;
let analytics = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  try {
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    // Explicitly guarantee persistent local session across browser reloads
    setPersistence(auth, browserLocalPersistence).catch((err) => {
      console.warn("Could not set auth persistence:", err);
    });
    db = getFirestore(app);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: "select_account" });

    // Initialize analytics if supported in current environment
    if (typeof window !== "undefined") {
      isSupported().then((supported) => {
        if (supported) {
          analytics = getAnalytics(app);
        }
      }).catch(() => {});
    }
  } catch (error) {
    console.error("Firebase init failed:", error);
  }
}

export { 
  app, 
  auth, 
  db, 
  analytics,
  googleProvider,
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  signInWithPopup, 
  signInAnonymously,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  browserLocalPersistence,
  setPersistence,
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  onSnapshot,
  limit,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  increment
};

