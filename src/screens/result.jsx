import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  ScrollView,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function ResultsScreen({
  route,
  navigation,
  onDetails,
  onScanAgain,
}) {
  const incoming = route?.params?.result ?? route?.params ?? {};
  const computedScore =
    typeof incoming.score === "number"
      ? Math.max(0, Math.min(1, incoming.score))
      : 0.82;

  const statusText = incoming.status || incoming.fruitType || "Unknown";
  const quality = incoming.verdict || incoming.quality || "Unknown";
  
  // Determine quality status
  const isGood = quality.includes("Good");
  const isBad = quality.includes("Bad");
  const isMixed = quality.includes("Mixed");
  
  const verdictText = isGood ? "Excellent Quality" : 
                      isBad ? "Poor Quality" : 
                      isMixed ? "Mixed Quality" : quality;
  
  const verdictColor = isGood ? "#21a02c" : isBad ? "#ef4444" : "#f59e0b";
  const bgColor = isGood ? "#e8f5e9" : isBad ? "#fef2f2" : "#fef3c7";
  const iconName = isGood ? "check-circle" : isBad ? "cancel" : "warning";

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(progressAnim, {
        toValue: computedScore,
        duration: 1500,
        useNativeDriver: false,
      }),
    ]).start();
  }, [computedScore]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.screen}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              onPress={() => navigation?.navigate("Home")} 
              style={styles.backButton}
            >
              <MaterialIcons name="arrow-back" size={24} color="#111" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Analysis Complete</Text>
            <View style={styles.placeholder} />
          </View>

          {/* Quality Banner */}
          <Animated.View 
            style={[
              styles.qualityBanner,
              { backgroundColor: bgColor, transform: [{ scale: scaleAnim }] }
            ]}
          >
            <View style={[styles.qualityIconContainer, { backgroundColor: verdictColor }]}>
              <MaterialIcons name={iconName} size={56} color="#fff" />
            </View>
            <View style={styles.qualityTextContainer}>
              <Text style={styles.qualityLabel}>Quality Assessment</Text>
              <Text style={[styles.qualityText, { color: verdictColor }]}>
                {verdictText}
              </Text>
              <Text style={styles.qualitySubtext}>
                {isGood ? "Safe to consume" : isBad ? "Not recommended" : "Inspect carefully"}
              </Text>
            </View>
          </Animated.View>

          {/* Fruit Card */}
          <Animated.View 
            style={[
              styles.fruitCard,
              { transform: [{ scale: scaleAnim }] }
            ]}
          >
            <View style={styles.fruitHeader}>
              <View style={styles.fruitIconWrapper}>
                <MaterialIcons name="eco" size={48} color="#21a02c" />
              </View>
              <View style={styles.fruitTextContainer}>
                <Text style={styles.fruitLabel}>Detected Fruit</Text>
                <Text style={styles.fruitName}>{statusText}</Text>
              </View>
            </View>

            {/* Confidence Meter */}
            <View style={styles.confidenceSection}>
              <View style={styles.confidenceHeader}>
                <View style={styles.confidenceTitleRow}>
                  <MaterialIcons name="psychology" size={20} color="#64748b" />
                  <Text style={styles.confidenceTitle}>AI Confidence Level</Text>
                </View>
                <Text style={styles.confidencePercent}>
                  {(computedScore * 100).toFixed(1)}%
                </Text>
              </View>
              
              <View style={styles.progressBarContainer}>
                <Animated.View
                  style={[
                    styles.progressBarFill,
                    {
                      width: progressWidth,
                      backgroundColor: verdictColor,
                    },
                  ]}
                >
                  <View style={styles.progressShine} />
                </Animated.View>
              </View>

              <View style={styles.confidenceLabels}>
                <Text style={styles.confidenceLabelText}>0%</Text>
                <Text style={styles.confidenceLabelText}>50%</Text>
                <Text style={styles.confidenceLabelText}>100%</Text>
              </View>
            </View>
          </Animated.View>

          {/* Quality Indicators */}
          <View style={styles.indicatorsTitle}>
            <MaterialIcons name="analytics" size={24} color="#111" />
            <Text style={styles.indicatorsTitleText}>Quality Metrics</Text>
          </View>

          <View style={styles.indicatorsContainer}>
            <Animated.View 
              style={[
                styles.indicatorCard,
                { transform: [{ scale: scaleAnim }] }
              ]}
            >
              <View style={[styles.indicatorIcon, { backgroundColor: "#e8f5e9" }]}>
                <MaterialIcons name="spa" size={32} color="#21a02c" />
              </View>
              <Text style={styles.indicatorLabel}>Freshness</Text>
              <View style={styles.indicatorValueContainer}>
                <Text style={styles.indicatorValue}>
                  {incoming.freshness || 85}
                </Text>
                <Text style={styles.indicatorUnit}>%</Text>
              </View>
              <View style={styles.indicatorBar}>
                <View 
                  style={[
                    styles.indicatorBarFill, 
                    { 
                      width: `${incoming.freshness || 85}%`,
                      backgroundColor: "#21a02c"
                    }
                  ]} 
                />
              </View>
              <Text style={styles.indicatorStatus}>
                {(incoming.freshness || 85) > 80 ? "Excellent" : (incoming.freshness || 85) > 60 ? "Good" : "Poor"}
              </Text>
            </Animated.View>

            <Animated.View 
              style={[
                styles.indicatorCard,
                { transform: [{ scale: scaleAnim }] }
              ]}
            >
              <View style={[styles.indicatorIcon, { backgroundColor: "#fef3c7" }]}>
                <MaterialIcons name="wb-sunny" size={32} color="#f59e0b" />
              </View>
              <Text style={styles.indicatorLabel}>Ripeness</Text>
              <View style={styles.indicatorValueContainer}>
                <Text style={styles.indicatorValue}>
                  {incoming.ripeness || 75}
                </Text>
                <Text style={styles.indicatorUnit}>%</Text>
              </View>
              <View style={styles.indicatorBar}>
                <View 
                  style={[
                    styles.indicatorBarFill, 
                    { 
                      width: `${incoming.ripeness || 75}%`,
                      backgroundColor: "#f59e0b"
                    }
                  ]} 
                />
              </View>
              <Text style={styles.indicatorStatus}>
                {(incoming.ripeness || 75) > 80 ? "Ripe" : (incoming.ripeness || 75) > 60 ? "Ripening" : "Unripe"}
              </Text>
            </Animated.View>

            <Animated.View 
              style={[
                styles.indicatorCard,
                { transform: [{ scale: scaleAnim }] }
              ]}
            >
              <View style={[styles.indicatorIcon, { backgroundColor: "#dbeafe" }]}>
                <MaterialIcons name="verified" size={32} color="#3b82f6" />
              </View>
              <Text style={styles.indicatorLabel}>Safety Score</Text>
              <View style={styles.indicatorValueContainer}>
                <Text style={styles.indicatorValue}>
                  {incoming.safetyScore || 90}
                </Text>
                <Text style={styles.indicatorUnit}>/100</Text>
              </View>
              <View style={styles.indicatorBar}>
                <View 
                  style={[
                    styles.indicatorBarFill, 
                    { 
                      width: `${incoming.safetyScore || 90}%`,
                      backgroundColor: "#3b82f6"
                    }
                  ]} 
                />
              </View>
              <Text style={styles.indicatorStatus}>
                {(incoming.safetyScore || 90) > 80 ? "Safe" : (incoming.safetyScore || 90) > 60 ? "Moderate" : "Unsafe"}
              </Text>
            </Animated.View>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.detailsButton]}
              onPress={
                onDetails ??
                (() => {
                  navigation?.navigate("Details", {
                    result: incoming,
                    imageUri: route?.params?.imageUri,
                    temperature: route?.params?.temperature,
                    humidity: route?.params?.humidity,
                  });
                })
              }
              activeOpacity={0.8}
            >
              <MaterialIcons name="info" size={22} color="#fff" />
              <Text style={styles.buttonText}>View Full Details</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.scanButton]}
              onPress={onScanAgain ?? (() => navigation?.navigate("Home"))}
              activeOpacity={0.8}
            >
              <MaterialIcons name="camera-alt" size={22} color="#21a02c" />
              <Text style={[styles.buttonText, { color: "#21a02c" }]}>
                Scan Another
              </Text>
            </TouchableOpacity>
          </View>

          {/* Processing Time */}
          {incoming.processingTime && (
            <View style={styles.processingInfo}>
              <MaterialIcons name="schedule" size={16} color="#94a3b8" />
              <Text style={styles.processingText}>
                Analysis completed in {incoming.processingTime}
              </Text>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  scrollContent: {
    paddingBottom: 40,
  },
  container: {
    paddingTop: 50,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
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
  qualityBanner: {
    marginHorizontal: 24,
    borderRadius: 24,
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  qualityIconContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  qualityTextContainer: {
    flex: 1,
  },
  qualityLabel: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  qualityText: {
    fontSize: 28,
    fontWeight: "900",
    marginBottom: 4,
  },
  qualitySubtext: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
  },
  fruitCard: {
    backgroundColor: "#fff",
    marginHorizontal: 24,
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  fruitHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  fruitIconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  fruitTextContainer: {
    flex: 1,
  },
  fruitLabel: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  fruitName: {
    fontSize: 26,
    fontWeight: "800",
    color: "#111",
  },
  confidenceSection: {
    marginTop: 4,
  },
  confidenceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  confidenceTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  confidenceTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111",
    marginLeft: 8,
  },
  confidencePercent: {
    fontSize: 24,
    fontWeight: "800",
    color: "#21a02c",
  },
  progressBarContainer: {
    height: 12,
    backgroundColor: "#f1f5f9",
    borderRadius: 6,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 6,
    position: "relative",
    overflow: "hidden",
  },
  progressShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  confidenceLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  confidenceLabelText: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "600",
  },
  indicatorsTitle: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  indicatorsTitleText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111",
    marginLeft: 10,
  },
  indicatorsContainer: {
    flexDirection: "row",
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 24,
  },
  indicatorCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  indicatorIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  indicatorLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
  },
  indicatorValueContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 12,
  },
  indicatorValue: {
    fontSize: 32,
    fontWeight: "800",
    color: "#111",
  },
  indicatorUnit: {
    fontSize: 16,
    fontWeight: "600",
    color: "#64748b",
    marginLeft: 2,
  },
  indicatorBar: {
    width: "100%",
    height: 6,
    backgroundColor: "#f1f5f9",
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 8,
  },
  indicatorBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  indicatorStatus: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  buttonContainer: {
    flexDirection: "row",
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 16,
  },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  detailsButton: {
    backgroundColor: "#21a02c",
  },
  scanButton: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#21a02c",
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
    marginLeft: 8,
  },
  processingInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  processingText: {
    fontSize: 13,
    color: "#94a3b8",
    marginLeft: 6,
    fontWeight: "500",
  },
});
