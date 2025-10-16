// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBOQwj4238z5nR76LDy3uVasIDn4HHecF4",
  authDomain: "cartraderpk-9655d.firebaseapp.com",
  projectId: "cartraderpk-9655d",
  storageBucket: "cartraderpk-9655d.firebasestorage.app",
  messagingSenderId: "157028476548",
  appId: "1:157028476548:web:89fe0477d8e63b5f5e44d1",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);