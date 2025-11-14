import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Dimensions,
  SafeAreaView,
  Animated,
  Easing,
} from "react-native";
import Svg, { Circle, Defs, LinearGradient, Stop, Path } from "react-native-svg";

const { width, height } = Dimensions.get("window");

const fruitBg = require("../../assets/background.jpeg");

// Floating particle component
const FloatingParticle = ({ delay, duration, startX, startY, endY }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: endY,
            duration: duration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: duration * 0.3,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(opacity, {
          toValue: 0,
          duration: duration * 0.2,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          left: startX,
          top: startY,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    />
  );
};

export default function FlashScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideUp = useRef(new Animated.Value(50)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Start entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(slideUp, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous rotation animation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Progress bar animation for 5 seconds
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 5000,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();

    // Navigate after 5 seconds
    const timer = setTimeout(() => {
      navigation.navigate("Auth");
    }, 5000);

    return () => clearTimeout(timer);
  }, [navigation]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={fruitBg}
        style={styles.bg}
        imageStyle={styles.bgImage}
      >
        {/* Dark Overlay with Gradient */}
        <View style={styles.gradientOverlay} />

        {/* Animated Background Circles */}
        <Animated.View
          style={[
            styles.circleBackground,
            {
              transform: [{ rotate }, { scale: 1.2 }],
              opacity: 0.1,
            },
          ]}
        >
          <Svg height={width * 2} width={width * 2}>
            <Defs>
              <LinearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#00f260" stopOpacity="0.8" />
                <Stop offset="100%" stopColor="#0575e6" stopOpacity="0.8" />
              </LinearGradient>
            </Defs>
            <Circle cx={width} cy={width} r={width * 0.6} fill="url(#grad1)" />
            <Circle
              cx={width * 1.2}
              cy={width * 0.8}
              r={width * 0.4}
              fill="rgba(255,255,255,0.1)"
            />
          </Svg>
        </Animated.View>

        {/* Floating Particles */}
        {[...Array(12)].map((_, i) => (
          <FloatingParticle
            key={i}
            delay={i * 400}
            duration={3000 + i * 200}
            startX={Math.random() * width}
            startY={height * 0.2 + Math.random() * (height * 0.3)}
            endY={-100}
          />
        ))}

        {/* Main Content */}
        <Animated.View
          style={[
            styles.contentContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Logo/Icon Area with Pulse */}
          <Animated.View
            style={[
              styles.logoContainer,
              {
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            <Svg height="120" width="120" viewBox="0 0 100 100">
              <Defs>
                <LinearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#ff6b6b" stopOpacity="1" />
                  <Stop offset="50%" stopColor="#feca57" stopOpacity="1" />
                  <Stop offset="100%" stopColor="#48dbfb" stopOpacity="1" />
                </LinearGradient>
              </Defs>
              <Path
                d="M50 10 C30 10, 15 25, 15 45 C15 70, 50 90, 50 90 C50 90, 85 70, 85 45 C85 25, 70 10, 50 10 Z"
                fill="url(#logoGrad)"
              />
              <Circle cx="40" cy="35" r="3" fill="white" opacity="0.8" />
              <Circle cx="60" cy="35" r="3" fill="white" opacity="0.8" />
              <Path
                d="M 35 50 Q 50 60 65 50"
                stroke="white"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                opacity="0.8"
              />
            </Svg>
          </Animated.View>

          {/* Animated Title */}
          <Animated.View
            style={[
              styles.titleContainer,
              {
                transform: [{ translateY: slideUp }],
              },
            ]}
          >
            <Text style={styles.mainTitle}>Intelligent</Text>
            <View style={styles.titleRow}>
              <Text style={styles.titleAccent}>Fruit</Text>
              <Text style={styles.titleSeparator}>•</Text>
              <Text style={styles.titleAccent}>Quality</Text>
            </View>
            <Text style={styles.mainTitle}>Checker</Text>
          </Animated.View>

          {/* Glassmorphism Panel */}
          <Animated.View
            style={[
              styles.glassPanel,
              {
                opacity: fadeAnim,
              },
            ]}
          >
            <View style={styles.glassContent}>
              <View style={styles.featureRow}>
                <View style={styles.featureDot} />
                <Text style={styles.featureText}>AI-Powered Analysis</Text>
              </View>
              <View style={styles.featureRow}>
                <View style={styles.featureDot} />
                <Text style={styles.featureText}>Real-Time Detection</Text>
              </View>
              <View style={styles.featureRow}>
                <View style={styles.featureDot} />
                <Text style={styles.featureText}>Smart Quality Insights</Text>
              </View>
            </View>

            {/* Decorative Line */}
            <View style={styles.decorativeLine} />

            <Text style={styles.tagline}>
              Where AI meets nature —{"\n"}the smarter way to check fruit quality
            </Text>
          </Animated.View>

          {/* Progress Indicator */}
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>Loading Experience...</Text>
            <View style={styles.progressBar}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    width: progressWidth,
                  },
                ]}
              />
            </View>
          </View>
        </Animated.View>

        {/* Bottom Decorative Elements */}
        <View style={styles.bottomDecoration}>
          <Svg height="100" width={width}>
            <Defs>
              <LinearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor="rgba(255,107,107,0.3)" />
                <Stop offset="50%" stopColor="rgba(254,202,87,0.3)" />
                <Stop offset="100%" stopColor="rgba(72,219,251,0.3)" />
              </LinearGradient>
            </Defs>
            <Path
              d={`M0,50 Q${width * 0.25},30 ${width * 0.5},50 T${width},50 L${width},100 L0,100 Z`}
              fill="url(#waveGrad)"
            />
          </Svg>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  bg: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  bgImage: {
    width: "100%",
    height: "100%",
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  circleBackground: {
    position: "absolute",
    top: -width * 0.5,
    left: -width * 0.5,
  },
  particle: {
    position: "absolute",
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.6)",
    shadowColor: "#fff",
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 5,
  },
  contentContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    zIndex: 1,
  },
  logoContainer: {
    marginBottom: 40,
    shadowColor: "#fff",
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  titleContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  mainTitle: {
    color: "#fff",
    fontSize: 42,
    fontWeight: "800",
    letterSpacing: 2,
    textTransform: "uppercase",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },
  titleAccent: {
    color: "#feca57",
    fontSize: 48,
    fontWeight: "900",
    letterSpacing: 1,
    textShadowColor: "rgba(254,202,87,0.5)",
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 12,
  },
  titleSeparator: {
    color: "#48dbfb",
    fontSize: 32,
    marginHorizontal: 12,
    fontWeight: "bold",
  },
  glassPanel: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 30,
    padding: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    backdropFilter: "blur(10px)",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
    width: width * 0.85,
    marginBottom: 40,
  },
  glassContent: {
    marginBottom: 20,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },
  featureDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#48dbfb",
    marginRight: 12,
    shadowColor: "#48dbfb",
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  featureText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  decorativeLine: {
    height: 2,
    backgroundColor: "rgba(255,255,255,0.2)",
    marginVertical: 16,
    borderRadius: 1,
  },
  tagline: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 14,
    fontStyle: "italic",
    textAlign: "center",
    lineHeight: 22,
    letterSpacing: 0.3,
  },
  progressContainer: {
    width: width * 0.7,
    alignItems: "center",
  },
  progressText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    marginBottom: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  progressBar: {
    width: "100%",
    height: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#48dbfb",
    borderRadius: 2,
    shadowColor: "#48dbfb",
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  bottomDecoration: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 0,
  },
});
