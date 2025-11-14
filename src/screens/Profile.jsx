import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  ActivityIndicator,
  Image,
  TextInput,
  ScrollView,
  Modal,
  Platform,
} from "react-native";
import { MaterialIcons, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { ref as dbRef, get, update } from "firebase/database";
import { database } from "../config/firebaseConfig";
import { getStoredUserData, logoutUser } from "../services/authService";

const { width, height } = Dimensions.get("window");

export default function ProfileScreen({ navigation }) {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editedData, setEditedData] = useState({
    name: "",
    phone: "",
    bio: "",
  });

  useEffect(() => {
    loadUserData();
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Please grant camera roll permissions to upload profile picture");
      }
    }
  };

  const loadUserData = async () => {
    try {
      const localData = await getStoredUserData();
      if (localData) {
        // Fetch full profile from Firebase Realtime Database
        const userRef = dbRef(database, `users/${localData.uid}`);
        const snapshot = await get(userRef);

        if (snapshot.exists()) {
          const firebaseData = snapshot.val();
          const fullUserData = {
            ...localData,
            ...firebaseData,
          };
          setUserData(fullUserData);
          setEditedData({
            name: fullUserData.name || "",
            phone: fullUserData.phone || "",
            bio: fullUserData.bio || "",
          });
        } else {
          setUserData(localData);
          setEditedData({
            name: localData.name || "",
            phone: "",
            bio: "",
          });
        }
      }
    } catch (error) {
      console.error("Error loading user data:", error);
      Alert.alert("Error", "Failed to load profile data");
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await uploadProfilePicture(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const uploadProfilePicture = async (uri) => {
    if (!userData?.uid) return;

    setUploading(true);
    try {
      // Create assets/profilePictures directory if it doesn't exist
      const profilePicturesDir = `${FileSystem.documentDirectory}assets/profilePictures`;
      const dirInfo = await FileSystem.getInfoAsync(profilePicturesDir);

      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(profilePicturesDir, { intermediates: true });
      }

      // Create unique filename with user ID
      const filename = `${userData.uid}_${Date.now()}.jpg`;
      const localPath = `${profilePicturesDir}/${filename}`;

      // Copy the image to local assets folder
      await FileSystem.copyAsync({
        from: uri,
        to: localPath,
      });

      // Store the local path in Firebase Realtime Database
      const userRef = dbRef(database, `users/${userData.uid}`);
      await update(userRef, {
        profilePicture: localPath,
        updatedAt: new Date().toISOString(),
      });

      // Update local state
      setUserData({ ...userData, profilePicture: localPath });
      Alert.alert("Success", "Profile picture updated successfully!");
    } catch (error) {
      console.error("Error saving profile picture:", error);
      console.error("Error details:", error.message);
      Alert.alert("Error", `Failed to save profile picture: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!userData?.uid) return;

    try {
      const userRef = dbRef(database, `users/${userData.uid}`);
      await update(userRef, {
        name: editedData.name,
        phone: editedData.phone,
        bio: editedData.bio,
        updatedAt: new Date().toISOString(),
      });

      setUserData({ ...userData, ...editedData });
      setEditMode(false);
      Alert.alert("Success", "Profile updated successfully!");
    } catch (error) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", "Failed to update profile");
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            setLoggingOut(true);
            try {
              await logoutUser();
              navigation.reset({
                index: 0,
                routes: [{ name: "Login" }],
              });
            } catch (error) {
              Alert.alert("Error", "Failed to logout. Please try again.");
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={["#10b981", "#059669"]} style={styles.loadingGradient}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with Gradient */}
        <LinearGradient colors={["#10b981", "#059669", "#047857"]} style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>My Profile</Text>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => setEditMode(!editMode)}
            >
              <Ionicons
                name={editMode ? "close" : "create-outline"}
                size={24}
                color="#fff"
              />
            </TouchableOpacity>
          </View>

          {/* Profile Picture Section */}
          <View style={styles.profilePictureSection}>
            <TouchableOpacity
              style={styles.profilePictureContainer}
              onPress={pickImage}
              disabled={uploading}
            >
              {uploading ? (
                <View style={styles.profilePicture}>
                  <ActivityIndicator size="large" color="#10b981" />
                </View>
              ) : userData?.profilePicture ? (
                <Image
                  source={{ uri: userData.profilePicture }}
                  style={styles.profilePicture}
                />
              ) : (
                <View style={[styles.profilePicture, styles.placeholderPicture]}>
                  <Text style={styles.placeholderText}>
                    {userData?.name?.charAt(0).toUpperCase() || "U"}
                  </Text>
                </View>
              )}
              <View style={styles.cameraIconContainer}>
                <Ionicons name="camera" size={20} color="#fff" />
              </View>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Profile Content */}
        <View style={styles.content}>
          {userData ? (
            <>
              {/* User Info Card */}
              <View style={styles.card}>
                {editMode ? (
                  <>
                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>Name</Text>
                      <TextInput
                        style={styles.input}
                        value={editedData.name}
                        onChangeText={(text) =>
                          setEditedData({ ...editedData, name: text })
                        }
                        placeholder="Enter your name"
                        placeholderTextColor="#9ca3af"
                      />
                    </View>

                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>Phone</Text>
                      <TextInput
                        style={styles.input}
                        value={editedData.phone}
                        onChangeText={(text) =>
                          setEditedData({ ...editedData, phone: text })
                        }
                        placeholder="Enter your phone number"
                        placeholderTextColor="#9ca3af"
                        keyboardType="phone-pad"
                      />
                    </View>

                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>Bio</Text>
                      <TextInput
                        style={[styles.input, styles.textArea]}
                        value={editedData.bio}
                        onChangeText={(text) =>
                          setEditedData({ ...editedData, bio: text })
                        }
                        placeholder="Tell us about yourself"
                        placeholderTextColor="#9ca3af"
                        multiline
                        numberOfLines={4}
                      />
                    </View>

                    <TouchableOpacity
                      style={styles.saveButton}
                      onPress={handleSaveProfile}
                    >
                      <Ionicons name="checkmark-circle" size={20} color="#fff" />
                      <Text style={styles.saveButtonText}>Save Changes</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <View style={styles.infoRow}>
                      <View style={styles.iconCircle}>
                        <Ionicons name="person" size={20} color="#10b981" />
                      </View>
                      <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>Name</Text>
                        <Text style={styles.infoValue}>
                          {userData.name || "Not set"}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.infoRow}>
                      <View style={styles.iconCircle}>
                        <Ionicons name="mail" size={20} color="#10b981" />
                      </View>
                      <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>Email</Text>
                        <Text style={styles.infoValue}>{userData.email}</Text>
                      </View>
                    </View>

                    {userData.phone && (
                      <>
                        <View style={styles.divider} />
                        <View style={styles.infoRow}>
                          <View style={styles.iconCircle}>
                            <Ionicons name="call" size={20} color="#10b981" />
                          </View>
                          <View style={styles.infoContent}>
                            <Text style={styles.infoLabel}>Phone</Text>
                            <Text style={styles.infoValue}>{userData.phone}</Text>
                          </View>
                        </View>
                      </>
                    )}

                    {userData.bio && (
                      <>
                        <View style={styles.divider} />
                        <View style={styles.infoRow}>
                          <View style={styles.iconCircle}>
                            <Ionicons name="document-text" size={20} color="#10b981" />
                          </View>
                          <View style={styles.infoContent}>
                            <Text style={styles.infoLabel}>Bio</Text>
                            <Text style={styles.infoValue}>{userData.bio}</Text>
                          </View>
                        </View>
                      </>
                    )}
                  </>
                )}
              </View>

              {/* Stats Card */}
              <View style={styles.statsCard}>
                <Text style={styles.statsTitle}>Account Info</Text>
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Ionicons name="calendar" size={24} color="#10b981" />
                    <Text style={styles.statLabel}>Member Since</Text>
                    <Text style={styles.statValue}>
                      {userData.createdAt
                        ? new Date(userData.createdAt).toLocaleDateString()
                        : "N/A"}
                    </Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Ionicons name="shield-checkmark" size={24} color="#10b981" />
                    <Text style={styles.statLabel}>Status</Text>
                    <Text style={styles.statValue}>Active</Text>
                  </View>
                </View>
              </View>

              {/* Logout Button */}
              <TouchableOpacity
                style={[styles.logoutButton, loggingOut && styles.logoutButtonDisabled]}
                onPress={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <Ionicons name="log-out-outline" size={22} color="#fff" />
                    <Text style={styles.logoutButtonText}>Logout</Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.noDataContainer}>
              <Ionicons name="person-outline" size={64} color="#ccc" />
              <Text style={styles.noDataText}>No profile data available</Text>
              <Text style={styles.noDataSubtext}>
                Please log in to view your profile
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  },
  loadingGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
  header: {
    paddingTop: 60,
    paddingBottom: 80,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  profilePictureSection: {
    alignItems: "center",
    marginTop: 10,
  },
  profilePictureContainer: {
    position: "relative",
    zIndex: 1,
  },
  profilePicture: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 1,
  },
  placeholderPicture: {
    backgroundColor: "#10b981",
  },
  placeholderText: {
    fontSize: 48,
    fontWeight: "700",
    color: "#fff",
  },
  cameraIconContainer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#10b981",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
    zIndex: 999,
    elevation: 10,
  },
  content: {
    flex: 1,
    padding: 20,
    marginTop: -40,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#f0fdf4",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 4,
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 16,
    color: "#1f2937",
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 8,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: "#1f2937",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  saveButton: {
    backgroundColor: "#10b981",
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  statsCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1f2937",
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    backgroundColor: "#e5e7eb",
    marginHorizontal: 16,
  },
  statLabel: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 8,
    fontWeight: "500",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1f2937",
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: "#ef4444",
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutButtonDisabled: {
    backgroundColor: "#9ca3af",
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  noDataContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  noDataText: {
    fontSize: 18,
    color: "#6b7280",
    marginTop: 16,
    textAlign: "center",
    fontWeight: "600",
  },
  noDataSubtext: {
    fontSize: 14,
    color: "#9ca3af",
    marginTop: 8,
    textAlign: "center",
  },
});
