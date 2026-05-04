import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// ─────────────────────────────────────────────────────────
// Replace every value below with your Firebase project's
// credentials: Firebase Console → Project Settings → General
// ─────────────────────────────────────────────────────────
const firebaseConfig = {
    apiKey: "AIzaSyAosjKTWiYXYqtJmFUI2fwQPkD9LNsbFLA",
    authDomain: "whatsapp-d1b5f.firebaseapp.com",
    databaseURL: "https://whatsapp-d1b5f-default-rtdb.firebaseio.com",
    projectId: "whatsapp-d1b5f",
    storageBucket: "whatsapp-d1b5f.firebasestorage.app",
    messagingSenderId: "968913465256",
    appId: "1:968913465256:web:d05ec1de5cf07d7ba8f79d",
    measurementId: "G-E279N5PFR5"
  };
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);