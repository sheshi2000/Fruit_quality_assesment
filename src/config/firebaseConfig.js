import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import AsyncStorage from '@react-native-async-storage/async-storage';

// TODO: Replace with your Firebase project configuration
// Get this from Firebase Console > Project Settings > General > Your apps
const firebaseConfig = {
 apiKey: "AIzaSyAwD9E0DqxT7yJWVeMOnbl988bHHJwD1VQ",
  authDomain: "bojunhala-9c21a.firebaseapp.com",
  projectId: "bojunhala-9c21a",
  storageBucket: "bojunhala-9c21a.firebasestorage.app",
  messagingSenderId: "251157521027",
  appId: "1:251157521027:web:ef900ab45f9b5fb2e8f1b6",
  measurementId: "G-8LY2PX248M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication with AsyncStorage for persistence
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Realtime Database and get a reference to the service
export const database = getDatabase(app);

export default app;
