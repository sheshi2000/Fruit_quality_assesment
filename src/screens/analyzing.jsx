import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Alert,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { API_BASE_URL, API_ENDPOINTS } from '../config/api';

const { width, height } = Dimensions.get("window");

export default function AnalyzingScreen({ navigation, route, onCancel }) {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef(null);
  const [statusMessage, setStatusMessage] = useState("Connecting to AI server...");
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    // Rotation animation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    ).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    const performAnalysis = async () => {
      try {
        const { imageUri, temperature, humidity } = route?.params || {};

        if (!imageUri) {
          Alert.alert("Error", "No image provided for analysis.", [
            { text: "OK", onPress: () => navigation.goBack() }
          ]);
          return;
        }

        // Step 1: Health check
        setCurrentStep(0);
        setStatusMessage("Connecting to AI server...");
        const healthCheck = await fetch(`${API_BASE_URL}/health`);
        const healthData = await healthCheck.json();

        if (healthData.status !== 'healthy') {
          throw new Error('Backend server is not ready.');
        }

        // Step 2: Prepare image
        setCurrentStep(1);
        setStatusMessage("Preparing image...");
        await new Promise(resolve => setTimeout(resolve, 500));

        const formData = new FormData();
        const filename = imageUri.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        formData.append('image', {
          uri: imageUri,
          name: filename || 'photo.jpg',
          type: type,
        });

        // Step 3: AI Analysis
        setCurrentStep(2);
        setStatusMessage("Running AI analysis...");
        const startTime = Date.now();

        console.log("🎯 Sending to:", API_ENDPOINTS.predictAdvanced);
        console.log("📦 FormData prepared with image");

        const response = await fetch(API_ENDPOINTS.predictAdvanced, {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'ngrok-skip-browser-warning': 'true',
          },
          body: formData,
        });

        console.log("📥 Response status:", response.status);
        console.log("📥 Response headers:", JSON.stringify([...response.headers.entries()]));

        const responseText = await response.text();
        console.log("📥 Response text (first 500 chars):", responseText.substring(0, 500));

        if (!response.ok) {
          let errorData;
          try {
            errorData = JSON.parse(responseText);
          } catch (e) {
            errorData = { error: responseText };
          }
          console.error("❌ API Error:", errorData);
          throw new Error(errorData.error || 'Prediction failed');
        }

        const predictionResult = JSON.parse(responseText);
        const processingTime = Date.now() - startTime;

        // Step 4: Process results
        setCurrentStep(3);
        setStatusMessage("Processing results...");
        await new Promise(resolve => setTimeout(resolve, 500));

        const { prediction, top_predictions } = predictionResult;

        const qualityMapping = {
          'Good Quality': { freshness: 95, ripeness: 85 },
          'Bad Quality': { freshness: 30, ripeness: 20 },
          'Mixed Quality': { freshness: 65, ripeness: 60 },
        };

        const qualityData = qualityMapping[prediction.quality] || { freshness: 50, ripeness: 50 };

        const recommendations = [];
        if (prediction.quality === 'Good Quality') {
          recommendations.push('✓ Fruit is fresh and ready to consume');
          recommendations.push('✓ Store in a cool, dry place');
          recommendations.push('✓ Best consumed within 2-3 days');
        } else if (prediction.quality === 'Bad Quality') {
          recommendations.push('✗ Fruit quality is poor');
          recommendations.push('✗ Not recommended for consumption');
          recommendations.push('✗ Consider composting');
        } else {
          recommendations.push('⚠ Mixed quality detected');
          recommendations.push('⚠ Inspect carefully before consuming');
          recommendations.push('⚠ Use soon or discard damaged parts');
        }

        const alternativePredictions = top_predictions.slice(1, 3).map(pred => ({
          fruit: pred.fruit,
          quality: pred.quality,
          confidence: Math.round(pred.confidence * 100),
        }));

        const qualityConfidence = prediction.confidence * 100;

        let safetyScore = 50;
        if (prediction.quality === 'Good Quality') {
          safetyScore = 85 + Math.random() * 10;
        } else if (prediction.quality === 'Bad Quality') {
          safetyScore = 20 + Math.random() * 20;
        } else {
          safetyScore = 50 + Math.random() * 20;
        }

        let recommendation = '';
        let shelfLife = '';
        if (prediction.quality === 'Good Quality') {
          recommendation = 'Safe to consume. Fruit is fresh and of good quality.';
          shelfLife = '3-5 days';
        } else if (prediction.quality === 'Bad Quality') {
          recommendation = 'Not recommended for consumption. Quality is poor.';
          shelfLife = 'Discard';
        } else {
          recommendation = 'Inspect carefully. Mixed quality detected.';
          shelfLife = '1-2 days';
        }

        const storageTips = [
          `Store ${prediction.fruit.toLowerCase()} in a cool, dry place`,
          'Keep away from direct sunlight',
          'Check regularly for signs of spoilage',
          'Consume within recommended shelf life',
        ];

        const resultData = {
          score: prediction.confidence,
          status: prediction.fruit,
          fruitType: prediction.fruit,
          quality: prediction.quality,
          verdict: prediction.quality,
          fruit: prediction.fruit,
          fruitConfidence: prediction.confidence * 100,
          qualityConfidence: qualityConfidence,
          safetyScore: Math.round(safetyScore),
          recommendation: recommendation,
          shelfLife: shelfLife,
          storageTips: storageTips,
          optimalTemp: [4, 10],
          optimalHumidity: [85, 95],
          freshness: qualityData.freshness,
          ripeness: qualityData.ripeness,
          recommendations: recommendations,
          alternativePredictions: alternativePredictions,
          analyzedAt: new Date().toISOString(),
          processingTime: `${(processingTime / 1000).toFixed(2)}s`,
        };

        setCurrentStep(4);
        setStatusMessage("Complete!");
        await new Promise(resolve => setTimeout(resolve, 300));

        navigation.replace("Details", {
          result: resultData,
          imageUri: imageUri,
          temperature: temperature,
          humidity: humidity,
        });

      } catch (error) {
        console.error("❌ Analysis error:", error);
        setIsAnalyzing(false);

        let errorTitle = "Analysis Failed";
        let errorMessage = error.message;

        if (error.message.includes('Network request failed') || error.message.includes('Failed to fetch')) {
          errorTitle = "Connection Error";
          errorMessage = `Cannot connect to the AI server.\n\nPlease check:\n1. Your internet connection\n2. The backend server is running\n3. The ngrok URL is correct`;
        } else if (error.message.includes('not ready')) {
          errorTitle = "Server Not Ready";
          errorMessage = "The AI server is still starting up. Please wait a moment and try again.";
        }

        Alert.alert(errorTitle, errorMessage, [
          { text: "Go Back", onPress: () => navigation.goBack() },
          {
            text: "Retry",
            onPress: () => {
              setIsAnalyzing(true);
              setCurrentStep(0);
              setStatusMessage("Connecting to AI server...");
              performAnalysis();
            }
          }
        ]);
      }
    };

    performAnalysis();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [navigation, route]);

  const handleCancel = () => {
    if (isAnalyzing) {
      Alert.alert("Cancel Analysis", "Are you sure you want to cancel?", [
        { text: "No", style: "cancel" },
        {
          text: "Yes",
          style: "destructive",
          onPress: () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            if (onCancel) onCancel();
            else navigation.goBack();
          },
        },
      ]);
    } else {
      if (onCancel) onCancel();
      else navigation.goBack();
    }
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const steps = [
    { icon: "cloud-upload", label: "Upload" },
    { icon: "image", label: "Prepare" },
    { icon: "psychology", label: "Analyze" },
    { icon: "check-circle", label: "Complete" },
  ];

  return (
    <View style={styles.screen}>
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#111" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>AI Analysis</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Main Content */}
        <View style={styles.content}>
          {/* Animated Scanner */}
          <View style={styles.scannerContainer}>
            <Animated.View
              style={[
                styles.scannerOuter,
                { transform: [{ rotate: spin }] },
              ]}
            >
              <View style={styles.scannerMiddle} />
            </Animated.View>

            <Animated.View
              style={[
                styles.scannerCenter,
                { transform: [{ scale: pulseAnim }] },
              ]}
            >
              <MaterialIcons name="eco" size={56} color="#21a02c" />
            </Animated.View>
          </View>

          {/* Status Card */}
          <View style={styles.statusCard}>
            <View style={styles.statusIconContainer}>
              <MaterialIcons name="auto-awesome" size={24} color="#21a02c" />
            </View>
            <View style={styles.statusTextContainer}>
              <Text style={styles.statusText}>{statusMessage}</Text>
              <Text style={styles.subStatusText}>
                Ensemble AI model processing
              </Text>
            </View>
          </View>

          {/* Progress Steps */}
          <View style={styles.stepsContainer}>
            {steps.map((step, index) => (
              <View key={index} style={styles.stepItem}>
                <View
                  style={[
                    styles.stepIcon,
                    index <= currentStep && styles.stepIconActive,
                  ]}
                >
                  <MaterialIcons
                    name={step.icon}
                    size={22}
                    color={index <= currentStep ? "#21a02c" : "#cbd5e1"}
                  />
                </View>
                <Text
                  style={[
                    styles.stepLabel,
                    index <= currentStep && styles.stepLabelActive,
                  ]}
                >
                  {step.label}
                </Text>
                {index < steps.length - 1 && (
                  <View
                    style={[
                      styles.stepLine,
                      index < currentStep && styles.stepLineActive,
                    ]}
                  />
                )}
              </View>
            ))}
          </View>

          {/* Info Text */}
          <Text style={styles.infoText}>
            Our AI is analyzing your fruit using advanced computer vision
          </Text>

          {/* Cancel Button */}
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancel}
            activeOpacity={0.7}
          >
            <MaterialIcons name="close" size={20} color="#ef4444" />
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  container: {
    flex: 1,
    paddingTop: Math.max(50, height * 0.06),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#f8f9fa",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111",
    letterSpacing: 0.3,
  },
  placeholder: {
    width: 44,
  },
  content: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 24,
  },
  scannerContainer: {
    width: 220,
    height: 220,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 50,
    position: "relative",
  },
  scannerOuter: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 3,
    borderColor: "#21a02c",
    borderStyle: "dashed",
  },
  scannerMiddle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    borderColor: "#86efac",
    position: "absolute",
    top: 17,
    left: 17,
  },
  scannerCenter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#21a02c",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  statusCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 20,
    padding: 20,
    width: "100%",
    marginBottom: 40,
    borderWidth: 1,
    borderColor: "#e8f5e9",
  },
  statusIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  statusTextContainer: {
    flex: 1,
  },
  statusText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111",
    marginBottom: 4,
  },
  subStatusText: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
  },
  stepsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: 40,
    paddingHorizontal: 10,
  },
  stepItem: {
    alignItems: "center",
    flex: 1,
    position: "relative",
  },
  stepIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "#e2e8f0",
  },
  stepIconActive: {
    backgroundColor: "#e8f5e9",
    borderColor: "#21a02c",
  },
  stepLabel: {
    fontSize: 12,
    color: "#94a3b8",
    fontWeight: "600",
  },
  stepLabelActive: {
    color: "#21a02c",
  },
  stepLine: {
    position: "absolute",
    top: 26,
    left: "60%",
    width: "80%",
    height: 2,
    backgroundColor: "#e2e8f0",
    zIndex: -1,
  },
  stepLineActive: {
    backgroundColor: "#21a02c",
  },
  infoText: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 30,
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  cancelButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fef2f2",
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  cancelText: {
    color: "#ef4444",
    fontWeight: "700",
    fontSize: 16,
    marginLeft: 8,
  },
});
