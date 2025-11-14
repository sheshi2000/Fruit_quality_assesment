import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Image,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { API_ENDPOINTS } from '../config/api';
import { generateQualityAdvice } from '../services/geminiService';

export default function DetailsScreen({ route, navigation }) {
  const { result, imageUri, temperature, humidity } = route.params || {};
  const [apiResponse, setApiResponse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [aiAdvice, setAiAdvice] = useState("");
  const [adviceLoading, setAdviceLoading] = useState(false);

  useEffect(() => {
    fetchRealPrediction();
  }, []);

  const fetchRealPrediction = async () => {
    if (!imageUri) {
      setError("No image provided");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Create FormData with the image file (same format as analyzing.jsx)
      const formData = new FormData();
      const filename = imageUri.split('/').pop();
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';

      formData.append('image', {
        uri: imageUri,
        name: filename || 'photo.jpg',
        type: type,
      });

      // Call the real API using the same format as analyzing.jsx
      const response = await fetch(API_ENDPOINTS.predictAdvanced, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: formData,
      });

      const responseText = await response.text();

      if (!response.ok) {
        let errorData;
        try {
          errorData = JSON.parse(responseText);
        } catch (e) {
          errorData = { error: responseText };
        }
        throw new Error(errorData.error || `API Error: ${response.status}`);
      }

      const data = JSON.parse(responseText);
      setApiResponse(data);

      // Fetch AI advice after getting prediction
      if (data?.prediction?.fruit) {
        fetchAIAdvice(
          data.prediction.fruit,
          data.prediction.quality,
          humidity || 50,
          temperature || 20
        );
      }

    } catch (err) {
      console.error("API Error:", err);
      setError(`Failed to fetch prediction: ${err.message}`);
      setApiResponse(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchAIAdvice = async (fruitName, quality, humidityValue, temperatureValue) => {
    try {
      setAdviceLoading(true);
      console.log("🤖 Fetching AI advice for:", fruitName, quality);

      const advice = await generateQualityAdvice(
        fruitName,
        quality,
        humidityValue,
        temperatureValue
      );

      setAiAdvice(advice);
      console.log("✅ AI advice received");
    } catch (err) {
      console.error("❌ AI advice error:", err);
      setAiAdvice("Unable to generate AI advice at this time. Please try again later.");
    } finally {
      setAdviceLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation?.goBack()}
            style={styles.backButton}
          >
            <MaterialIcons name="arrow-back" size={24} color="#111" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Loading...</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#21a02c" />
          <Text style={styles.loadingText}>Fetching real prediction...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation?.goBack()}
            style={styles.backButton}
          >
            <MaterialIcons name="arrow-back" size={24} color="#111" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Error</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.errorContainer}>
          <MaterialIcons name="error-outline" size={64} color="#ef4444" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchRealPrediction}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#111" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Analysis Results</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {/* Uploaded Image */}
        {imageUri && (
          <View style={styles.imageCard}>
            <View style={styles.imageHeader}>
              <MaterialIcons name="image" size={20} color="#21a02c" />
              <Text style={styles.imageTitle}>Uploaded Image</Text>
            </View>
            <Image
              source={{ uri: imageUri }}
              style={styles.uploadedImage}
              resizeMode="cover"
            />
          </View>
        )}

        {/* Top Prediction - Enhanced Design */}
        {apiResponse?.top_predictions && apiResponse.top_predictions.length > 0 && (
          <View style={styles.predictionsSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconWrapper}>
                <MaterialIcons name="auto-awesome" size={24} color="#21a02c" />
              </View>
              <View style={styles.sectionTitleContainer}>
                <Text style={styles.sectionTitle}>AI Prediction Results</Text>
                <Text style={styles.sectionSubtitle}>Ensemble model analysis</Text>
              </View>
            </View>

            {(() => {
              const topPrediction = apiResponse.top_predictions[0];
              const confidencePercent = (topPrediction.confidence * 100).toFixed(1);
              const qualityColor = topPrediction.quality === 'Good Quality' ? '#22c55e' :
                topPrediction.quality === 'Bad Quality' ? '#ef4444' : '#f59e0b';
              const qualityBgColor = topPrediction.quality === 'Good Quality' ? '#f0fdf4' :
                topPrediction.quality === 'Bad Quality' ? '#fef2f2' : '#fffbeb';
              const qualityIcon = topPrediction.quality === 'Good Quality' ? 'check-circle' :
                topPrediction.quality === 'Bad Quality' ? 'cancel' : 'warning';

              return (
                <View style={styles.primaryDetectionContainer}>
                  {/* Top Badge Row */}
                  <View style={styles.badgeRow}>
                    <View style={styles.primaryBadge}>
                      <MaterialIcons name="stars" size={18} color="#fff" />
                      <Text style={styles.primaryBadgeText}>PRIMARY DETECTION</Text>
                    </View>
                    <View style={[styles.statusDot, { backgroundColor: qualityColor }]} />
                  </View>

                  {/* Hero Card */}
                  <View style={[styles.heroCard, { backgroundColor: qualityBgColor }]}>
                    {/* Fruit Display Section */}
                    <View style={styles.fruitDisplaySection}>
                      <View style={styles.fruitIconContainer}>
                        <View style={[styles.iconOuterRing, { borderColor: qualityColor }]}>
                          <View style={[styles.iconInnerCircle, { backgroundColor: qualityColor }]}>
                            <MaterialIcons name="eco" size={44} color="#fff" />
                          </View>
                        </View>
                      </View>

                      <View style={styles.fruitNameSection}>
                        <Text style={styles.detectedLabel}>DETECTED FRUIT</Text>
                        <Text style={styles.fruitNameLarge} numberOfLines={2}>
                          {topPrediction.fruit}
                        </Text>
                        <View style={styles.fruitMetaBadge}>
                          <MaterialIcons name="science" size={12} color="#64748b" />
                          <Text style={styles.metaText}>AI Classification</Text>
                        </View>
                      </View>
                    </View>

                    {/* Divider */}
                    <View style={styles.sectionDivider} />

                    {/* Stats Grid */}
                    <View style={styles.statsGrid}>
                      {/* Confidence Stat */}
                      <View style={styles.statBox}>
                        <View style={styles.statIconBox}>
                          <MaterialIcons name="psychology" size={24} color="#21a02c" />
                        </View>
                        <Text style={styles.statLabel}>AI Confidence</Text>
                        <Text style={[styles.statValue, { color: qualityColor }]}>
                          {confidencePercent}%
                        </Text>
                        <View style={styles.miniBar}>
                          <View
                            style={[
                              styles.miniBarFill,
                              {
                                width: `${confidencePercent}%`,
                                backgroundColor: qualityColor
                              }
                            ]}
                          />
                        </View>
                      </View>

                      {/* Quality Stat */}
                      <View style={styles.statBox}>
                        <View style={styles.statIconBox}>
                          <MaterialIcons name={qualityIcon} size={24} color={qualityColor} />
                        </View>
                        <Text style={styles.statLabel}>Quality STAT</Text>
                        <Text style={[styles.statValue, { color: qualityColor, fontSize: 16 }]}>
                          {topPrediction.quality.replace(' Quality', '')}
                        </Text>
                        <View style={[styles.qualityBadge, { backgroundColor: qualityColor }]}>
                          <Text style={styles.qualityBadgeText}>
                            {topPrediction.quality === 'Good Quality' ? 'SAFE' :
                              topPrediction.quality === 'Bad Quality' ? 'UNSAFE' : 'CAUTION'}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Divider */}
                    <View style={styles.sectionDivider} />

                    {/* Detailed Accuracy Section */}
                    <View style={styles.accuracySection}>
                      <View style={styles.accuracyHeader}>
                        <View style={styles.accuracyTitleRow}>
                          <MaterialIcons name="analytics" size={20} color="#111" />
                          <Text style={styles.accuracyTitle}>Accuracy </Text>
                        </View>
                        <View style={styles.accuracyScoreBadge}>
                          <Text style={styles.accuracyScoreText}>{confidencePercent}%</Text>
                        </View>
                      </View>

                      {/* Progress Bar with Gradient */}
                      <View style={styles.accuracyBarContainer}>
                        <View style={styles.accuracyBarBg}>
                          <View
                            style={[
                              styles.accuracyBarFill,
                              {
                                width: `${confidencePercent}%`,
                                backgroundColor: qualityColor
                              }
                            ]}
                          >
                            <View style={styles.barGradient} />
                            <View style={styles.barGlow} />
                          </View>
                        </View>

                        {/* Scale Markers */}
                        <View style={styles.scaleMarkers}>
                          {[0, 20, 40, 60, 80, 100].map((mark) => (
                            <View key={mark} style={styles.markerItem}>
                              <View style={[
                                styles.markerTick,
                                parseFloat(confidencePercent) >= mark && { backgroundColor: qualityColor }
                              ]} />
                              <Text style={[
                                styles.markerLabel,
                                parseFloat(confidencePercent) >= mark && { color: qualityColor, fontWeight: '700' }
                              ]}>
                                {mark}
                              </Text>
                            </View>
                          ))}
                        </View>
                      </View>


                    </View>

                    {/* Model Info Footer */}
                    <View style={styles.modelInfoFooter}>
                      <View style={styles.modelInfoItem}>
                        <MaterialIcons name="memory" size={14} color="#94a3b8" />
                        <Text style={styles.modelInfoText}>Ensemble Model</Text>
                      </View>
                      <View style={styles.modelInfoDivider} />
                      <View style={styles.modelInfoItem}>
                        <MaterialIcons name="speed" size={14} color="#94a3b8" />
                        <Text style={styles.modelInfoText}>Real-time Analysis</Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })()}

            {/* Alternative Predictions */}
            {apiResponse.top_predictions.length > 1 && (
              <View style={styles.alternativesContainer}>
                <Text style={styles.alternativesTitle}>Alternative Predictions</Text>
                {apiResponse.top_predictions.slice(1, 3).map((pred, index) => {
                  const altConfidence = (pred.confidence * 100).toFixed(1);
                  const altQualityColor = pred.quality === 'Good Quality' ? '#22c55e' :
                    pred.quality === 'Bad Quality' ? '#ef4444' : '#f59e0b';

                  return (
                    <View key={index} style={styles.alternativeCard}>
                      <View style={styles.alternativeRank}>
                        <Text style={styles.rankNumber}>#{index + 2}</Text>
                      </View>
                      <View style={styles.alternativeInfo}>
                        <Text style={styles.alternativeFruit}>{pred.fruit}</Text>
                        <Text style={[styles.alternativeQuality, { color: altQualityColor }]}>
                          {pred.quality}
                        </Text>
                      </View>
                      <View style={styles.alternativeConfidence}>
                        <Text style={styles.alternativePercent}>{altConfidence}%</Text>
                        <View style={styles.miniProgressBar}>
                          <View
                            style={[
                              styles.miniProgressFill,
                              {
                                width: `${altConfidence}%`,
                                backgroundColor: altQualityColor
                              }
                            ]}
                          />
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        )}

        {/* Environmental Conditions Card */}
        {(temperature !== null && temperature !== undefined) || (humidity !== null && humidity !== undefined) ? (
          <View style={styles.environmentalCard}>
            <View style={styles.envHeader}>
              <View style={styles.envIconWrapper}>
                <MaterialIcons name="wb-cloudy" size={24} color="#3b82f6" />
              </View>
              <View style={styles.envTitleContainer}>
                <Text style={styles.envTitle}>Environmental Conditions</Text>
                <Text style={styles.envSubtitle}>Captured during analysis</Text>
              </View>
            </View>

            <View style={styles.envDataGrid}>
              {/* Temperature Card */}
              {temperature !== null && temperature !== undefined && (
                <View style={styles.envDataCard}>
                  <View style={styles.envDataIconBox}>
                    <MaterialIcons name="thermostat" size={32} color="#ef4444" />
                  </View>
                  <Text style={styles.envDataLabel}>Temperature</Text>
                  <View style={styles.envDataValueRow}>
                    <Text style={styles.envDataValue}>{temperature}</Text>
                    <Text style={styles.envDataUnit}>°C</Text>
                  </View>
                  <View style={styles.envDataBar}>
                    <View
                      style={[
                        styles.envDataBarFill,
                        {
                          width: `${Math.min((temperature / 50) * 100, 100)}%`,
                          backgroundColor: "#ef4444"
                        }
                      ]}
                    />
                  </View>
                  <Text style={styles.envDataStatus}>
                    {temperature < 10 ? "Cold" : temperature < 25 ? "Moderate" : temperature < 35 ? "Warm" : "Hot"}
                  </Text>
                </View>
              )}

              {/* Humidity Card */}
              {humidity !== null && humidity !== undefined && (
                <View style={styles.envDataCard}>
                  <View style={styles.envDataIconBox}>
                    <MaterialIcons name="water-drop" size={32} color="#3b82f6" />
                  </View>
                  <Text style={styles.envDataLabel}>Humidity</Text>
                  <View style={styles.envDataValueRow}>
                    <Text style={styles.envDataValue}>{humidity}</Text>
                    <Text style={styles.envDataUnit}>%</Text>
                  </View>
                  <View style={styles.envDataBar}>
                    <View
                      style={[
                        styles.envDataBarFill,
                        {
                          width: `${humidity}%`,
                          backgroundColor: "#3b82f6"
                        }
                      ]}
                    />
                  </View>
                  <Text style={styles.envDataStatus}>
                    {humidity < 30 ? "Dry" : humidity < 60 ? "Moderate" : humidity < 80 ? "Humid" : "Very Humid"}
                  </Text>
                </View>
              )}
            </View>

            {/* Storage Recommendation */}
            <View style={styles.storageRecommendation}>
              <MaterialIcons name="info" size={18} color="#64748b" />
              <Text style={styles.storageRecommendationText}>
                {temperature !== null && temperature < 15 && humidity !== null && humidity > 80
                  ? "Ideal conditions for most fruits. Store in cool, dry place."
                  : temperature !== null && temperature > 30
                    ? "High temperature detected. Refrigerate perishable fruits immediately."
                    : humidity !== null && humidity < 40
                      ? "Low humidity. Store fruits in sealed containers to prevent drying."
                      : "Monitor storage conditions regularly for optimal freshness."}
              </Text>
            </View>
          </View>
        ) : null}

        {/* AI-Generated Quality Advice */}
        {apiResponse?.prediction?.fruit && (
          <View style={styles.aiAdviceCard}>
            <View style={styles.aiAdviceHeader}>
              <View style={styles.aiIconWrapper}>
                <MaterialIcons name="auto-awesome" size={24} color="#8b5cf6" />
              </View>
              <View style={styles.aiTitleContainer}>
                <Text style={styles.aiAdviceTitle}>AI Quality Insights</Text>
                <Text style={styles.aiAdviceSubtitle}>Powered by Gemini AI</Text>
              </View>
              {adviceLoading && (
                <ActivityIndicator size="small" color="#8b5cf6" />
              )}
            </View>

            {adviceLoading ? (
              <View style={styles.aiLoadingContainer}>
                <ActivityIndicator size="large" color="#8b5cf6" />
                <Text style={styles.aiLoadingText}>Generating personalized advice...</Text>
              </View>
            ) : aiAdvice ? (
              <View style={styles.aiAdviceContent}>
                <Text style={styles.aiAdviceText}>{aiAdvice}</Text>
              </View>
            ) : (
              <View style={styles.aiEmptyState}>
                <MaterialIcons name="lightbulb" size={48} color="#cbd5e1" />
                <Text style={styles.aiEmptyText}>No advice available</Text>
              </View>
            )}

            {/* Refresh Advice Button */}
            {!adviceLoading && aiAdvice && (
              <TouchableOpacity
                style={styles.refreshAdviceButton}
                onPress={() => fetchAIAdvice(
                  apiResponse.prediction.fruit,
                  apiResponse.prediction.quality,
                  humidity || 50,
                  temperature || 20
                )}
              >
                <MaterialIcons name="refresh" size={18} color="#8b5cf6" />
                <Text style={styles.refreshAdviceText}>Regenerate Advice</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={fetchRealPrediction}
        >
          <MaterialIcons name="refresh" size={20} color="#fff" />
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
  },
  placeholder: {
    width: 44,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
    fontWeight: "500",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#666",
    marginTop: 12,
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#21a02c",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  imageCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  imageHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  imageTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
    marginLeft: 8,
  },
  uploadedImage: {
    width: "100%",
    height: 200,
    borderRadius: 12,
  },
  predictionsSection: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: "#f1f5f9",
  },
  sectionIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  sectionTitleContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111",
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 13,
    fontWeight: "500",
    color: "#64748b",
  },
  primaryDetectionContainer: {
    marginBottom: 20,
  },
  badgeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  primaryBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#21a02c",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: "#21a02c",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  primaryBadgeText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#fff",
    marginLeft: 8,
    letterSpacing: 1,
  },
  statusDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  heroCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: "#e8f5e9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  fruitDisplaySection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  fruitIconContainer: {
    marginRight: 16,
  },
  iconOuterRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  iconInnerCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  pulseRing: {
    position: "absolute",
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    top: -5,
    left: -5,
    opacity: 0.3,
  },
  fruitNameSection: {
    flex: 1,
    paddingRight: 8,
  },
  detectedLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748b",
    marginBottom: 4,
    letterSpacing: 1,
  },
  fruitNameLarge: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.3,
    flexWrap: "wrap",
  },
  fruitMetaBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  metaText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748b",
    marginLeft: 4,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 16,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  statIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#f8f9fa",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748b",
    marginBottom: 6,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "900",
    marginBottom: 10,
    textAlign: "center",
  },
  miniBar: {
    width: "100%",
    height: 6,
    backgroundColor: "#f1f5f9",
    borderRadius: 3,
    overflow: "hidden",
  },
  miniBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  qualityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  qualityBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.8,
  },
  accuracySection: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  accuracyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  accuracyTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  accuracyTitle: {
    fontSize: 10,
    fontWeight: "800",
    color: "#111",
    marginLeft: 8,
  },
  accuracyScoreBadge: {
    backgroundColor: "#e8f5e9",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  accuracyScoreText: {
    fontSize: 16,
    fontWeight: "900",
    color: "#21a02c",
  },
  accuracyBarContainer: {
    marginBottom: 16,
  },
  accuracyBarBg: {
    height: 16,
    backgroundColor: "#f1f5f9",
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 12,
  },
  accuracyBarFill: {
    height: "100%",
    borderRadius: 8,
    position: "relative",
  },
  barGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "50%",
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  barGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  scaleMarkers: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  markerItem: {
    alignItems: "center",
  },
  markerTick: {
    width: 2,
    height: 8,
    backgroundColor: "#cbd5e1",
    marginBottom: 4,
  },
  markerLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#94a3b8",
  },
  accuracyDescription: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 12,
  },
  accuracyDescText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748b",
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  modelInfoFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  modelInfoItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  modelInfoText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#94a3b8",
    marginLeft: 6,
  },
  modelInfoDivider: {
    width: 1,
    height: 12,
    backgroundColor: "#cbd5e1",
    marginHorizontal: 16,
  },
  alternativesContainer: {
    marginTop: 8,
  },
  alternativesTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
    marginBottom: 12,
  },
  alternativeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  alternativeRank: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#e2e8f0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  rankNumber: {
    fontSize: 14,
    fontWeight: "800",
    color: "#64748b",
  },
  alternativeInfo: {
    flex: 1,
  },
  alternativeFruit: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
    marginBottom: 2,
  },
  alternativeQuality: {
    fontSize: 13,
    fontWeight: "600",
  },
  alternativeConfidence: {
    alignItems: "flex-end",
    minWidth: 60,
  },
  alternativePercent: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111",
    marginBottom: 4,
  },
  miniProgressBar: {
    width: 50,
    height: 4,
    backgroundColor: "#e2e8f0",
    borderRadius: 2,
    overflow: "hidden",
  },
  miniProgressFill: {
    height: "100%",
    borderRadius: 2,
  },
  environmentalCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: "#e8f5e9",
  },
  envHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  envIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#dbeafe",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  envTitleContainer: {
    flex: 1,
  },
  envTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111",
    marginBottom: 2,
  },
  envSubtitle: {
    fontSize: 12,
    fontWeight: "500",
    color: "#64748b",
  },
  envDataGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  envDataCard: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  envDataIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  envDataLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748b",
    marginBottom: 8,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  envDataValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 12,
  },
  envDataValue: {
    fontSize: 32,
    fontWeight: "900",
    color: "#111",
  },
  envDataUnit: {
    fontSize: 16,
    fontWeight: "700",
    color: "#64748b",
    marginLeft: 4,
  },
  envDataBar: {
    width: "100%",
    height: 6,
    backgroundColor: "#e2e8f0",
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 8,
  },
  envDataBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  envDataStatus: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  storageRecommendation: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#f0f9ff",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  storageRecommendationText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
    color: "#1e40af",
    marginLeft: 10,
    lineHeight: 18,
  },
  aiAdviceCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#8b5cf6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 2,
    borderColor: "#ede9fe",
  },
  aiAdviceHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  aiIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#f5f3ff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  aiTitleContainer: {
    flex: 1,
  },
  aiAdviceTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111",
    marginBottom: 2,
  },
  aiAdviceSubtitle: {
    fontSize: 12,
    fontWeight: "500",
    color: "#8b5cf6",
  },
  aiLoadingContainer: {
    alignItems: "center",
    paddingVertical: 32,
  },
  aiLoadingText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: "500",
    color: "#64748b",
  },
  aiAdviceContent: {
    backgroundColor: "#faf9fc",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#ede9fe",
  },
  aiAdviceText: {
    fontSize: 14,
    fontWeight: "400",
    color: "#374151",
    lineHeight: 22,
  },
  aiEmptyState: {
    alignItems: "center",
    paddingVertical: 32,
  },
  aiEmptyText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: "500",
    color: "#94a3b8",
  },
  refreshAdviceButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f5f3ff",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#ede9fe",
  },
  refreshAdviceText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#8b5cf6",
    marginLeft: 8,
  },
  responseCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  responseHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  responseTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
    marginLeft: 8,
  },
  jsonContainer: {
    backgroundColor: "#1f2937",
    borderRadius: 8,
    padding: 16,
    maxHeight: 300,
  },
  jsonText: {
    color: "#f9fafb",
    fontSize: 12,
    fontFamily: "monospace",
    lineHeight: 18,
  },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#21a02c",
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 40,
  },
  refreshButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 8,
  },
});
