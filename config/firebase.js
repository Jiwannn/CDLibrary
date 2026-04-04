import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyANYofVH4cK-Urdg0zDznsOkih1Wj4Z0qo",
  authDomain: "cdlibrary-a5dbb.firebaseapp.com",
  projectId: "cdlibrary-a5dbb",
  storageBucket: "cdlibrary-a5dbb.firebasestorage.app",
  messagingSenderId: "572405793240",
  appId: "1:572405793240:web:4a4bdb07e8771fb46732ad",
  measurementId: "G-ZSD7FPWKRP"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});