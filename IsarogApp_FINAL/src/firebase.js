import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBnkBCnX1ynMeJ9dWZyI58rpcOfkIiU0uU",
  authDomain: "isarog-9b1cd.firebaseapp.com",
  projectId: "isarog-9b1cd",
  storageBucket: "isarog-9b1cd.firebasestorage.app",
  messagingSenderId: "1005299363399",
  appId: "1:1005299363399:web:89681cbf8cd897cae6cb62"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
