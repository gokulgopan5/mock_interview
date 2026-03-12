'use client';

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCcuOS3mRW55B32pFAmjzKHRQE1ZgL6vF0",
  authDomain: "mok-inter.firebaseapp.com",
  projectId: "mok-inter",
  storageBucket: "mok-inter.firebasestorage.app",
  messagingSenderId: "95301329954",
  appId: "1:95301329954:web:f08db510f5c8dea287967b",
  measurementId: "G-CDK0Q1HD0P"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export default app;
