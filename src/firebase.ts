import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBXWrxYV3kAMrcPtwSnvSA5FAUylaTXqiI",
  authDomain: "anis-budget.firebaseapp.com",
  projectId: "anis-budget",
  storageBucket: "anis-budget.firebasestorage.app",
  messagingSenderId: "1027093930231",
  appId: "1:1027093930231:web:53808ac2443c9fe64473f2"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
