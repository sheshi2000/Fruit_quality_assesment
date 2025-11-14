import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  SafeAreaView,
} from "react-native";

const { width, height } = Dimensions.get("window");

export default function AuthScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#f8f9fa" barStyle="dark-content" />

      {/* Header Section */}
      <View style={styles.header}>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <Text style={styles.logoText}>F</Text>
            </View>
            <Text style={styles.appName}>FCNN</Text>
          </View>
          <Text style={styles.tagline}>Advanced Neural Networks</Text>
        </View>

        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>Welcome Back</Text>
          <Text style={styles.welcomeSubtitle}>
            Sign in to access your personalized AI experience
          </Text>
        </View>

        {/* Auth Options Card */}
        <View style={styles.authCard}>
          <View style={styles.authOptions}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation.navigate("Login")}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>Sign In</Text>
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation.navigate("Register")}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryButtonText}>Create Account</Text>
            </TouchableOpacity>
          </View>

          {/* Feature highlights */}
          <View style={styles.features}>
            <Text style={styles.featuresTitle}>Why choose FCNN?</Text>
            <View style={styles.featureList}>
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Text style={styles.featureIconText}>🧠</Text>
                </View>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>Advanced AI</Text>
                  <Text style={styles.featureDescription}>State-of-the-art neural networks</Text>
                </View>
              </View>
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Text style={styles.featureIconText}>⚡</Text>
                </View>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>Fast Processing</Text>
                  <Text style={styles.featureDescription}>Lightning-fast computations</Text>
                </View>
              </View>
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Text style={styles.featureIconText}>🔒</Text>
                </View>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>Secure</Text>
                  <Text style={styles.featureDescription}>Your data is protected</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  header: {
    alignItems: "center",
    paddingTop: height * 0.08,
    paddingBottom: height * 0.04,
    paddingHorizontal: 20,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  logoIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#10b981",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  logoText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#ffffff",
  },
  appName: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1f2937",
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 14,
    color: "#6b7280",
    fontWeight: "500",
    textAlign: "center",
  },
  logoSection: {
    alignItems: "center",
    marginBottom: height * 0.06,
  },
  welcomeSection: {
    alignItems: "center",
    marginBottom: height * 0.04,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: "700",
    color: "#1f2937",
    marginBottom: 8,
    textAlign: "center",
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 300,
  },
  authCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 32,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 10,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    width: width > 400 ? 380 : width * 0.9,
    maxWidth: 500,
    alignSelf: "center",
  },
  authOptions: {
    marginBottom: 32,
  },
  primaryButton: {
    backgroundColor: "#10b981",
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    shadowColor: "#10b981",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#e5e7eb",
  },
  dividerText: {
    paddingHorizontal: 16,
    color: "#6b7280",
    fontSize: 14,
    fontWeight: "500",
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#d1d5db",
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#374151",
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  features: {
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
    paddingTop: 24,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 20,
    textAlign: "center",
  },
  featureList: {
    gap: 16,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  featureIconText: {
    fontSize: 20,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 2,
  },
  featureDescription: {
    fontSize: 14,
    color: "#6b7280",
  },
});
