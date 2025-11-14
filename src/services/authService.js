import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { ref, set, get } from 'firebase/database';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, database } from '../config/firebaseConfig';

/**
 * Register a new user with email, password, and name
 * Stores user data in Firebase Realtime Database
 */
export const registerUser = async (name, email, password) => {
  try {
    // Create user with Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCredential.user;

    // Update user profile with display name
    await updateProfile(user, {
      displayName: name,
    });

    // Store additional user data in Realtime Database
    await set(ref(database, 'users/' + user.uid), {
      name: name,
      email: email,
      createdAt: new Date().toISOString(),
      uid: user.uid,
    });

    return {
      success: true,
      user: {
        uid: user.uid,
        name: name,
        email: user.email,
      },
    };
  } catch (error) {
    console.error('Registration error:', error);
    return {
      success: false,
      error: getErrorMessage(error.code),
    };
  }
};

/**
 * Check if Firebase is properly initialized
 */
export const checkFirebaseInit = () => {
  try {
    console.log("Checking Firebase initialization...");
    console.log("Auth object:", auth);
    console.log("Database object:", database);
    console.log("Auth current user:", auth.currentUser);
    return {
      auth: !!auth,
      database: !!database,
      currentUser: !!auth.currentUser
    };
  } catch (error) {
    console.error("Firebase initialization check failed:", error);
    return {
      auth: false,
      database: false,
      currentUser: false,
      error: error.message
    };
  }
};

/**
 * Login user with email and password
 */
export const loginUser = async (email, password) => {
  try {
    console.log("Attempting to sign in with:", email);

    // Check if Firebase auth is properly initialized
    if (!auth) {
      throw new Error('Firebase auth not initialized');
    }

    console.log("Firebase auth object exists");

    // Add timeout to prevent hanging
    const loginPromise = signInWithEmailAndPassword(auth, email, password);
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Login timeout - check your internet connection')), 15000)
    );

    const userCredential = await Promise.race([loginPromise, timeoutPromise]);
    const user = userCredential.user;
    console.log("Firebase auth successful, user:", user.uid);

    // Fetch user data from Realtime Database
    console.log("Fetching user data from database...");
    const userSnapshot = await get(ref(database, 'users/' + user.uid));
    const userData = userSnapshot.exists() ? userSnapshot.val() : null;
    console.log("User data fetched:", userData);

    // Save login state to AsyncStorage
    await AsyncStorage.setItem('isLoggedIn', 'true');
    await AsyncStorage.setItem('userId', user.uid);
    await AsyncStorage.setItem('userEmail', user.email);
    await AsyncStorage.setItem('userName', userData?.name || user.displayName || '');

    console.log("Login state saved to AsyncStorage");

    return {
      success: true,
      user: {
        uid: user.uid,
        name: userData?.name || user.displayName,
        email: user.email,
      },
    };
  } catch (error) {
    console.error('Login error:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);

    // Handle timeout specifically
    if (error.message.includes('Login timeout')) {
      return {
        success: false,
        error: 'Login is taking too long. Please check your internet connection and try again.',
      };
    }

    return {
      success: false,
      error: getErrorMessage(error.code) || error.message,
    };
  }
};

/**
 * Logout current user
 */
export const logoutUser = async () => {
  try {
    await signOut(auth);

    // Clear login state from AsyncStorage
    await AsyncStorage.multiRemove(['isLoggedIn', 'userId', 'userEmail', 'userName']);
    console.log("Login state cleared from AsyncStorage");

    return { success: true };
  } catch (error) {
    console.error('Logout error:', error);
    return {
      success: false,
      error: 'Failed to logout',
    };
  }
};

/**
 * Check if user is logged in (from AsyncStorage)
 */
export const isUserLoggedIn = async () => {
  try {
    const isLoggedIn = await AsyncStorage.getItem('isLoggedIn');
    return isLoggedIn === 'true';
  } catch (error) {
    console.error('Error checking login state:', error);
    console.error('Error type:', typeof error);
    console.error('Error properties:', Object.keys(error || {}));
    return false;
  }
};

/**
 * Get stored user data from AsyncStorage
 */
export const getStoredUserData = async () => {
  try {
    const [userId, userEmail, userName] = await AsyncStorage.multiGet(['userId', 'userEmail', 'userName']);

    if (userId[1] && userEmail[1]) {
      return {
        uid: userId[1],
        email: userEmail[1],
        name: userName[1] || '',
      };
    }

    return null;
  } catch (error) {
    console.error('Error getting stored user data:', error);
    return null;
  }
};

/**
 * Send password reset email to user
 */
export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return {
      success: true,
      message: 'Password reset email sent successfully',
    };
  } catch (error) {
    console.error('Password reset error:', error);
    return {
      success: false,
      error: getErrorMessage(error.code),
    };
  }
};

/**
 * Convert Firebase error codes to user-friendly messages
 */
const getErrorMessage = (errorCode) => {
  switch (errorCode) {
    case 'auth/email-already-in-use':
      return 'This email is already registered';
    case 'auth/invalid-email':
      return 'Invalid email address';
    case 'auth/operation-not-allowed':
      return 'Operation not allowed';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters';
    case 'auth/user-disabled':
      return 'This account has been disabled';
    case 'auth/user-not-found':
      return 'No account found with this email';
    case 'auth/wrong-password':
      return 'Incorrect password';
    case 'auth/invalid-credential':
      return 'Invalid email or password';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later';
    case 'auth/network-request-failed':
      return 'Network error. Check your internet connection';
    default:
      return 'An error occurred. Please try again';
  }
};
