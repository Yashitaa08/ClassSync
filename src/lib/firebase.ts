import { initializeApp, getApps, getApp } from "firebase/app";

const firebaseConfig = {
  "projectId": "studio-6635518625-68a8f",
  "appId": "1:781591763099:web:2e54d3d9fd13bed0204e3e",
  "apiKey": "AIzaSyBVTEkxx9sjySs5jJLgM_5xoJyx1sdvZzM",
  "authDomain": "studio-6635518625-68a8f.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "781591763099"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export default app;
