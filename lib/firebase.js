import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyDR-k5QimsnHfiq2yrjcozgH2OOxjSjIQ8",
  authDomain: "fir-crm-341f3.firebaseapp.com",
  projectId: "fir-crm-341f3",
  storageBucket: "fir-crm-341f3.firebasestorage.app",
  messagingSenderId: "282715791671",
  appId: "1:282715791671:web:42393cae39c8a5c6473ab2",
  measurementId: "G-T3CQVHC8C2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export default app;

