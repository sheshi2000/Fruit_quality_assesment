import * as FileSystem from "expo-file-system";
import { ref as dbRef, get, update } from "firebase/database";
import { database } from "../config/firebaseConfig";

/**
 * Fetch user profile data from Firebase Realtime Database
 */
export const getUserProfile = async (userId) => {
  try {
    const userRef = dbRef(database, `users/${userId}`);
    const snapshot = await get(userRef);
    
    if (snapshot.exists()) {
      return {
        success: true,
        data: snapshot.val(),
      };
    }
    
    return {
      success: false,
      error: "Profile not found",
    };
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Update user profile data in Firebase Realtime Database
 */
export const updateUserProfile = async (userId, profileData) => {
  try {
    const userRef = dbRef(database, `users/${userId}`);
    await update(userRef, {
      ...profileData,
      updatedAt: new Date().toISOString(),
    });
    
    return {
      success: true,
      message: "Profile updated successfully",
    };
  } catch (error) {
    console.error("Error updating user profile:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Save profile picture to local assets folder
 */
export const uploadProfilePicture = async (userId, imageUri) => {
  try {
    // Create assets/profilePictures directory if it doesn't exist
    const profilePicturesDir = `${FileSystem.documentDirectory}assets/profilePictures`;
    const dirInfo = await FileSystem.getInfoAsync(profilePicturesDir);
    
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(profilePicturesDir, { intermediates: true });
    }

    // Create unique filename with user ID
    const filename = `${userId}_${Date.now()}.jpg`;
    const localPath = `${profilePicturesDir}/${filename}`;

    // Copy the image to local assets folder
    await FileSystem.copyAsync({
      from: imageUri,
      to: localPath,
    });

    // Store the local path in Firebase Realtime Database
    const userRef = dbRef(database, `users/${userId}`);
    await update(userRef, {
      profilePicture: localPath,
      updatedAt: new Date().toISOString(),
    });

    return {
      success: true,
      url: localPath,
      message: "Profile picture saved successfully",
    };
  } catch (error) {
    console.error("Error saving profile picture:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Delete profile picture from local storage
 */
export const deleteProfilePicture = async (userId, profilePicturePath) => {
  try {
    // Delete the local file if it exists
    if (profilePicturePath) {
      const fileInfo = await FileSystem.getInfoAsync(profilePicturePath);
      if (fileInfo.exists) {
        await FileSystem.deleteAsync(profilePicturePath);
      }
    }

    // Remove profile picture path from database
    const userRef = dbRef(database, `users/${userId}`);
    await update(userRef, {
      profilePicture: null,
      updatedAt: new Date().toISOString(),
    });

    return {
      success: true,
      message: "Profile picture deleted successfully",
    };
  } catch (error) {
    console.error("Error deleting profile picture:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};
