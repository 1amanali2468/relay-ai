
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";


const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "automateai-9d840.firebaseapp.com",
  projectId: "automateai-9d840",
  storageBucket: "automateai-9d840.firebasestorage.app",
  messagingSenderId: "1034875321597",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();








