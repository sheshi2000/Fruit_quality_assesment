import React, { useState, useEffect } from "react";
import { View, BackHandler, Text } from "react-native";
import {
  NavigationContainer,
  createNavigationContainerRef,
} from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialIcons } from "@expo/vector-icons";
import FlashScreen from "./src/screens/FlashScreen";
import RegisterScreen from "./src/screens/register";
import LoginScreen from "./src/screens/login";
import AuthScreen from "./src/screens/auth";
import HomeScreen from "./src/screens/home";
import AIChatbotScreen from "./src/screens/AIChatbot";
import AnalyzingScreen from "./src/screens/analyzing";
import DetailScreen from "./src/screens/details";
import ProfileScreen from "./src/screens/Profile";
import { isUserLoggedIn, getStoredUserData } from "./src/services/authService";

// Initialize TensorFlow.js

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const navigationRef = createNavigationContainerRef();

// Bottom Tab Navigator for Home and AI Chatbot
function MainTabs() {
  useEffect(() => {
    const backAction = () => {
      BackHandler.exitApp();
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === "HomeTab") {
            iconName = "home";
          } else if (route.name === "AIChatbot") {
            iconName = "chat";
          } else if (route.name === "Profile") {
            iconName = "person";
          } else if (route.name === "Analysis") {
            iconName = "analytics";
          }
          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#21a02c",
        tabBarInactiveTintColor: "#666",
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderTopColor: "#e0e0e0",
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 10,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{ tabBarLabel: "Home" }}
      />
      <Tab.Screen
        name="AIChatbot"
        component={AIChatbotScreen}
        options={{ tabBarLabel: "AI Assistant" }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: "Profile" }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [initialRoute, setInitialRoute] = useState("flash");
  const [isLoading, setIsLoading] = useState(true);

  // Initialize TensorFlow.js and check login state on app startup
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize TensorFlow.js platform
        console.log("🔄 Initializing TensorFlow.js platform...");
        
        console.log("✅ TensorFlow.js initialized successfully");
        console.log("🔧 TensorFlow.js backend:", tf.getBackend());

        // Test model files first
        console.log("🔄 Testing model files...");
        try {
          const { testModelFiles } = await import('./src/utils/simpleModelLoader');
          const filesOk = await testModelFiles();
          if (filesOk) {
            console.log("✅ Model files test passed");
          } else {
            console.warn("⚠️ Model files test failed");
          }
        } catch (error) {
          console.warn("⚠️ Model files");

        }

        // Initialize local AI service (commented out - service not yet implemented)
        // console.log("🔄 Initializing local AI service...");
        // try {
        //   await LocalFruitClassificationService.initialize();
        //   const serviceInfo = LocalFruitClassificationService.getServiceInfo();
        //   console.log("✅ Local AI service ready");
        //   console.log("🤖 TensorFlow.js backend:", serviceInfo.backend);
        //   console.log("📊 Supported fruits:", serviceInfo.totalClasses);
        // } catch (error) {
        //   console.warn("⚠️ AI service initialization failed:", error.message);
        //   console.warn("📱 App will continue, AI will initialize on first use");
        // }

        // Check login state
        console.log("🔄 Checking user login state...");
        const loggedIn = await isUserLoggedIn();
        const userData = await getStoredUserData();

        console.log("👤 Login state check:", { loggedIn, userData: !!userData });

        if (loggedIn && userData) {
          console.log("✅ User is logged in, navigating to dashboard");
          setInitialRoute("Home");
        } else {
          console.log("👤 User not logged in, showing auth flow");
          setInitialRoute("flash");
        }
      } catch (error) {
        console.error("Error during app initialization:", error);
        console.error("Error type:", typeof error);
        console.error("Error properties:", Object.keys(error || {}));
        setInitialRoute("flash");
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <View style={{ flex: 1 }}>
        <Stack.Navigator
          initialRouteName={initialRoute}
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="flash" component={FlashScreen} />
          <Stack.Screen name="Auth" component={AuthScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Home" component={MainTabs} />
          <Stack.Screen name="Analyzing" component={AnalyzingScreen} />
          <Stack.Screen name="Details" component={DetailScreen} />
        </Stack.Navigator>

        {/* {!hiddenRoutes.has(routeName) && (
          <FloatingMenuButton
            position="left"
            onPress={() => {
              if (!navigationRef.isReady()) return;
              if (navigationRef.canGoBack()) navigationRef.goBack();
              else navigationRef.navigate("Home");
            }}
            menuItems={[
              {
                key: "back",
                label: "Back",
                icon: "arrow-back",
                onPress: () => {
                  if (!navigationRef.isReady()) return;
                  if (navigationRef.canGoBack()) navigationRef.goBack();
                },
              },
              {
                key: "home",
                label: "Home",
                icon: "home",
                onPress: () => navigationRef.navigate("Home"),
              },
            ]}
          />
        )} */}
      </View>
    </NavigationContainer>
  );
}
