// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC2n9U3izV1rJxJBstPnorWErGfwO_dgGg",
  authDomain: "primeirospassos-99d0e.firebaseapp.com",
  projectId: "primeirospassos-99d0e",
  storageBucket: "primeirospassos-99d0e.appspot.com",
  messagingSenderId: "331017427420",
  appId: "1:331017427420:web:a7c6ce1b965e63d6539719"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };
