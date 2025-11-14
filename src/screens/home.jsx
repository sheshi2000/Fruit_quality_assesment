import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  SafeAreaView,
  useWindowDimensions,
  Alert,
  Modal,
  StatusBar,
  Switch,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";

export default function Home({ navigation, onCapture, onAnalyze }) {
  const { width, height } = useWindowDimensions();
  const [temperature, setTemperature] = useState("");
  const [humidity, setHumidity] = useState("");
  const [temperatureEnabled, setTemperatureEnabled] = useState(true);
  const [humidityEnabled, setHumidityEnabled] = useState(true);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [weatherError, setWeatherError] = useState("");
  const [capturedImage, setCapturedImage] = useState(null);

  // Weather API configuration - Replace with your actual OpenWeatherMap API key
  const API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY || "eab5c954d441294d8726daf73e29be44";

  useEffect(() => {
    fetchCurrentLocationWeather();
  }, []);

  const fetchCurrentLocationWeather = async () => {
    try {
      setWeatherLoading(true);
      setWeatherError("");

      // Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setWeatherError('Location permission denied');
        return;
      }

      // Get current location
      const locationResult = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLocation(locationResult.coords);

      // Fetch weather data
      await fetchWeatherData(locationResult.coords.latitude, locationResult.coords.longitude);

    } catch (error) {
      console.error('Error fetching weather:', error);
      setWeatherError('Failed to fetch weather data');
    } finally {
      setWeatherLoading(false);
    }
  };

  const fetchWeatherData = async (lat, lon) => {
    try {
      console.log('API Key being used:', API_KEY);
      console.log('API Key length:', API_KEY.length);

      if (API_KEY === "YOUR_OPENWEATHERMAP_API_KEY" || API_KEY.length < 20) {
        console.error('Invalid API key detected');
        setWeatherError('Please configure your OpenWeatherMap API key');
        return;
      }

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );

      console.log('API Response status:', response.status);
      console.log('API Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error response:', errorText);
        throw new Error(`Weather API request failed: ${response.status}`);
      }

      const data = await response.json();
      console.log('Weather API response:', data);

      if (data.main) {
        setTemperature(data.main.temp.toString());
        setHumidity(data.main.humidity.toString());
        setWeatherError(""); // Clear any previous errors
      } else {
        throw new Error('Invalid weather data format');
      }
    } catch (error) {
      console.error('Weather API error:', error);
      console.error('Error message:', error.message);
      setWeatherError(`Failed to fetch weather data: ${error.message}`);
    }
  };

  const handleAnalyze = () => {
    // Validate inputs
    if (!capturedImage) {
      Alert.alert(
        "No Image",
        "Please capture or upload a fruit image first."
      );
      return;
    }

    // Check if enabled fields have values
    if ((temperatureEnabled && !temperature) || (humidityEnabled && !humidity)) {
      Alert.alert(
        "Missing Data",
        "Please enter values for enabled environmental conditions or disable them to continue.",
        [
          { text: "OK", style: "default" },
        ]
      );
      return;
    }

    // Navigate with data - send null if disabled
    const tempValue = temperatureEnabled && temperature ? parseFloat(temperature) : null;
    const humidValue = humidityEnabled && humidity ? parseFloat(humidity) : null;

    navigation.navigate("Analyzing", {
      imageUri: capturedImage.uri,
      temperature: tempValue,
      humidity: humidValue,
    });
    console.log("Starting analysis:", {
      imageUri: capturedImage.uri,
      temperature: tempValue,
      humidity: humidValue,
    });
  };

  const handleCapture = () => {
    setPickerVisible(true);
  };

  const handlePickCamera = () => {
    setPickerVisible(false);
    setTimeout(openCamera, 0);
  };

  const handlePickLibrary = () => {
    setPickerVisible(false);
    setTimeout(openLibrary, 0);
  };

  const openLibrary = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Allow photo library access to continue."
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
      allowsEditing: false,
      selectionLimit: 1,
    });
    if (!result.canceled) {
      const asset = result.assets?.[0];
      setCapturedImage(asset);
      if (onCapture) onCapture(asset);
      console.log("Picked image:", asset?.uri);
    }
  };

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Allow camera access to continue.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
      allowsEditing: false,
    });
    if (!result.canceled) {
      const asset = result.assets?.[0];
      setCapturedImage(asset);
      if (onCapture) onCapture(asset);
      console.log("Captured image:", asset?.uri);
    }
  };

  const dynamicStyles = {
    topSection: {
      paddingTop: width > 400 ? 24 : 20,
      paddingBottom: width > 400 ? 32 : 28,
      paddingHorizontal: width > 400 ? 24 : 20,
    },
    title: {
      fontSize: width > 400 ? 22 : 19,
      lineHeight: width > 400 ? 30 : 26,
    },
    uploadCard: {
      minHeight: width > 400 ? 200 : 180,
      marginTop: width > 400 ? -50 : -45,
    },
    uploadText: {
      fontSize: width > 400 ? 16 : 15,
      lineHeight: width > 400 ? 22 : 20,
    },
    inputsSection: {
      marginTop: width > 400 ? 30 : 26,
    },
    input: {
      height: width > 400 ? 48 : 42,
      fontSize: width > 400 ? 16 : 15,
      paddingHorizontal: width > 400 ? 16 : 14,
    },
    analyzeBtn: {
      marginTop: width > 400 ? 28 : 24,
      marginBottom: width > 400 ? 28 : 24,
      paddingVertical: width > 400 ? 14 : 12,
      paddingHorizontal: width > 400 ? 80 : 70,
    },
    analyzeBtnText: {
      fontSize: width > 400 ? 17 : 16,
    },
    floatingMenuBtn: {
      bottom: width > 400 ? 30 : 24,
      left: width > 400 ? 30 : 24,
      width: width > 400 ? 60 : 56,
      height: width > 400 ? 60 : 56,
    },
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#1a7f23" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Modern Header with Welcome Message */}
          <View style={[styles.topSection, dynamicStyles.topSection]}>
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.greeting}>Welcome Back! 👋</Text>
                <Text style={[styles.title, dynamicStyles.title]}>
                  Analyze Fruit Freshness
                </Text>
              </View>
              <TouchableOpacity style={styles.notificationBtn}>
                <MaterialIcons name="notifications-none" size={26} color="#fff" />
              </TouchableOpacity>
            </View>
            <Text style={styles.subtitle}>
              {/* Capture or upload an image to check fruit quality instantly */}
            </Text>
          </View>

          {/* Enhanced Upload Card with Icons */}
          <View style={[styles.uploadCard, dynamicStyles.uploadCard]}>
            <TouchableOpacity
              style={styles.uploadBtn}
              onPress={handleCapture}
              activeOpacity={0.7}
            >
              <View style={styles.uploadIconContainer}>
                <MaterialIcons
                  name={capturedImage ? "check-circle" : "add-photo-alternate"}
                  size={width > 400 ? 48 : 42}
                  color={capturedImage ? "#21a02c" : "#21a02c"}
                />
              </View>
              <Text style={[styles.uploadText, dynamicStyles.uploadText]}>
                {capturedImage ? "Image Selected ✓" : "Capture or Upload Image"}
              </Text>
              <Text style={styles.uploadSubtext}>
                {capturedImage ? "Tap to change image" : "Tap to start analysis"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Modern Input Cards */}
          <View style={[styles.inputsSection, dynamicStyles.inputsSection]}>
            <View style={styles.weatherHeader}>
              <Text style={styles.sectionTitle}>Environmental Conditions</Text>
              <TouchableOpacity
                onPress={fetchCurrentLocationWeather}
                disabled={weatherLoading}
                style={styles.refreshButton}
              >
                <MaterialIcons
                  name={weatherLoading ? "hourglass-empty" : "refresh"}
                  size={20}
                  color={weatherLoading ? "#999" : "#21a02c"}
                />
              </TouchableOpacity>
            </View>

            {weatherError ? (
              <View style={styles.errorCard}>
                <MaterialIcons name="error-outline" size={20} color="#ef4444" />
                <Text style={styles.errorText}>{weatherError}</Text>
              </View>
            ) : null}

            <View style={styles.inputCard}>
              <View style={styles.inputIconWrapper}>
                <MaterialIcons name="thermostat" size={24} color="#21a02c" />
              </View>
              <View style={styles.inputContent}>
                <View style={styles.inputLabelRow}>
                  <Text style={styles.inputLabel}>
                    Temperature {weatherLoading ? "(Loading...)" : ""}
                  </Text>
                  <Switch
                    value={temperatureEnabled}
                    onValueChange={(value) => {
                      setTemperatureEnabled(value);
                      if (!value) setTemperature("");
                    }}
                    trackColor={{ false: "#d1d5db", true: "#86efac" }}
                    thumbColor={temperatureEnabled ? "#21a02c" : "#9ca3af"}
                  />
                </View>
                <TextInput
                  style={[styles.input, dynamicStyles.input, !temperatureEnabled && styles.inputDisabled]}
                  value={temperature}
                  onChangeText={setTemperature}
                  keyboardType="numeric"
                  placeholder={temperatureEnabled ? "Enter temperature in °C" : "Disabled"}
                  placeholderTextColor="#999"
                  editable={temperatureEnabled}
                />
              </View>
            </View>

            <View style={styles.inputCard}>
              <View style={styles.inputIconWrapper}>
                <MaterialIcons name="water-drop" size={24} color="#21a02c" />
              </View>
              <View style={styles.inputContent}>
                <View style={styles.inputLabelRow}>
                  <Text style={styles.inputLabel}>
                    Humidity {weatherLoading ? "(Loading...)" : ""}
                  </Text>
                  <Switch
                    value={humidityEnabled}
                    onValueChange={(value) => {
                      setHumidityEnabled(value);
                      if (!value) setHumidity("");
                    }}
                    trackColor={{ false: "#d1d5db", true: "#86efac" }}
                    thumbColor={humidityEnabled ? "#21a02c" : "#9ca3af"}
                  />
                </View>
                <TextInput
                  style={[styles.input, dynamicStyles.input, !humidityEnabled && styles.inputDisabled]}
                  value={humidity}
                  onChangeText={setHumidity}
                  keyboardType="numeric"
                  placeholder={humidityEnabled ? "Enter humidity in %" : "Disabled"}
                  placeholderTextColor="#999"
                  editable={humidityEnabled}
                />
              </View>
            </View>
          </View>

          {/* Modern Analyze Button */}
          <TouchableOpacity
            style={[styles.analyzeBtn, dynamicStyles.analyzeBtn]}
            onPress={handleAnalyze}
            activeOpacity={0.8}
          >
            <MaterialIcons name="analytics" size={22} color="#fff" style={{ marginRight: 8 }} />
            <Text style={[styles.analyzeBtnText, dynamicStyles.analyzeBtnText]}>
              Start Analysis
            </Text>
          </TouchableOpacity>

          {/* Quick Info Cards */}
          <View style={styles.infoCardsContainer}>
            <View style={styles.infoCard}>
              <MaterialIcons name="speed" size={24} color="#21a02c" />
              <Text style={styles.infoCardTitle}>Fast</Text>
              <Text style={styles.infoCardText}>Results in seconds</Text>
            </View>
            <View style={styles.infoCard}>
              <MaterialIcons name="verified" size={24} color="#21a02c" />
              <Text style={styles.infoCardTitle}>Accurate</Text>
              <Text style={styles.infoCardText}>AI-powered analysis</Text>
            </View>
            <View style={styles.infoCard}>
              <MaterialIcons name="eco" size={24} color="#21a02c" />
              <Text style={styles.infoCardTitle}>Fresh</Text>
              <Text style={styles.infoCardText}>Quality assured</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={pickerVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Select image source</Text>

            <TouchableOpacity
              style={styles.sheetOption}
              onPress={handlePickCamera}
            >
              <MaterialIcons name="photo-camera" size={24} color="#222" />
              <Text style={[styles.sheetOptionText, { marginLeft: 12 }]}>
                Camera
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetOption}
              onPress={handlePickLibrary}
            >
              <MaterialIcons name="photo-library" size={24} color="#222" />
              <Text style={[styles.sheetOptionText, { marginLeft: 12 }]}>
                Photo Library
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetCancel}
              onPress={() => setPickerVisible(false)}
            >
              <Text style={styles.sheetCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* <TouchableOpacity
        style={[styles.floatingMenuBtn, dynamicStyles.floatingMenuBtn]}
        onPress={() => navigation?.goBack()}
        activeOpacity={0.8}
      >
        <MaterialIcons name="menu" size={width > 400 ? 28 : 26} color="#fff" />
      </TouchableOpacity> */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  topSection: {
    backgroundColor: "#21a02c",
    paddingBottom: 30,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  greeting: {
    fontSize: 16,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "500",
    marginTop: 4,
    marginBottom: 4,
  },
  title: {
    color: "#fff",
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  subtitle: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 14,
    marginTop: 2,
    lineHeight: 20,
  },
  notificationBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  uploadCard: {
    marginHorizontal: 20,
    backgroundColor: "#fff",
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#e8f5e9",
  },
  uploadBtn: {
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  uploadIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  uploadText: {
    color: "#222",
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 6,
  },
  uploadSubtext: {
    color: "#666",
    fontSize: 13,
    textAlign: "center",
  },
  inputsSection: {
    paddingHorizontal: 20,
  },
  weatherHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  refreshButton: {
    padding: 8,
  },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fef2f2",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  errorText: {
    color: "#dc2626",
    fontSize: 14,
    fontWeight: "500",
    marginLeft: 8,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
    marginBottom: 16,
  },
  inputCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  inputIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  inputContent: {
    flex: 1,
  },
  inputLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  inputLabel: {
    color: "#666",
    fontWeight: "600",
    fontSize: 13,
  },
  input: {
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
    fontSize: 15,
    color: "#222",
    borderWidth: 1,
    borderColor: "#e8f5e9",
  },
  inputDisabled: {
    backgroundColor: "#f3f4f6",
    opacity: 0.6,
  },
  analyzeBtn: {
    backgroundColor: "#21a02c",
    borderRadius: 16,
    marginHorizontal: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#21a02c",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  analyzeBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 17,
    letterSpacing: 0.5,
  },
  infoCardsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginTop: 24,
    marginBottom: 20,
  },
  infoCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 4,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  infoCardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#222",
    marginTop: 8,
  },
  infoCardText: {
    fontSize: 11,
    color: "#666",
    marginTop: 4,
    textAlign: "center",
  },
  floatingMenuBtn: {
    position: "absolute",
    backgroundColor: "#21a02c",
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  // Modal styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
    marginBottom: 12,
  },
  sheetOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
  sheetOptionText: {
    fontSize: 16,
    color: "#222",
    fontWeight: "500",
  },
  sheetCancel: {
    marginTop: 6,
    paddingVertical: 14,
    alignItems: "center",
  },
  sheetCancelText: {
    fontSize: 16,
    color: "#d00",
    fontWeight: "600",
  },
});
