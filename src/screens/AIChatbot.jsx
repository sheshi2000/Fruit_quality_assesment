import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  Animated,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { sendMessageToGemini, getQuickSuggestions } from "../services/geminiService";
import * as Speech from 'expo-speech';

export default function AIChatbot() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! 👋 I'm your AI Fruit Expert powered by Gemini. I can help you with:\n\n🍎 Fruit freshness assessment\n🌡️ Storage recommendations\n📊 Nutritional information\n🔬 Quality indicators\n\nAsk me anything about fruits!",
      isBot: true,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const scrollViewRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  // Text-to-speech animation
  useEffect(() => {
    if (isSpeaking) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isSpeaking]);

  const handleSend = async () => {
    if (inputText.trim() === "" || isLoading) return;

    const userMessageText = inputText.trim();
    
    // Add user message
    const userMessage = {
      id: Date.now(),
      text: userMessageText,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    // Auto scroll to bottom
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      // Get response from Gemini API
      const response = await sendMessageToGemini(userMessageText, messages);
      
      const botResponse = {
        id: Date.now() + 1,
        text: response,
        isBot: true,
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, botResponse]);
      
      // Optionally speak the response (commented out by default)
      // Uncomment the line below to enable auto-speak responses
      // await speakMessage(response);
      
      // Auto scroll to bottom
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage = {
        id: Date.now() + 1,
        text: "I apologize, but I encountered an error. Please try again.",
        isBot: true,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Text-to-Speech for bot responses
  const speakMessage = async (text) => {
    try {
      // Check if already speaking
      if (isSpeaking) {
        Speech.stop();
        setIsSpeaking(false);
        return;
      }

      setIsSpeaking(true);
      
      await Speech.speak(text, {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.9,
        onDone: () => setIsSpeaking(false),
        onStopped: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    } catch (error) {
      console.error("Speech error:", error);
      setIsSpeaking(false);
    }
  };

  // Show info about voice input feature
  const showVoiceInputInfo = () => {
    Alert.alert(
      "Voice Input Coming Soon! 🎤",
      "Voice-to-text feature will be available in the next update.\n\nCurrently available:\n• Text-to-speech for bot responses (tap speaker icon)\n• Type your questions\n• Use quick suggestions",
      [{ text: "Got it!", style: "default" }]
    );
  };

  const quickPrompts = getQuickSuggestions();

  const handleQuickPrompt = (prompt) => {
    setInputText(prompt);
    // Auto-send after short delay
    setTimeout(() => {
      if (!isLoading) {
        setInputText(prompt);
        setTimeout(() => handleSend(), 100);
      }
    }, 300);
  };

  const clearChat = () => {
    Alert.alert(
      "Clear Chat History",
      "Are you sure you want to clear all messages?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => {
            setMessages([
              {
                id: 1,
                text: "Hello! 👋 I'm your AI Fruit Expert powered by Gemini. I can help you with:\n\n🍎 Fruit freshness assessment\n🌡️ Storage recommendations\n📊 Nutritional information\n🔬 Quality indicators\n\nAsk me anything about fruits!",
                isBot: true,
                timestamp: new Date(),
              },
            ]);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
        enabled
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.botIconContainer}>
              <MaterialIcons name="psychology" size={30} color="#fff" />
            </View>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>AI Fruit Expert</Text>
              <View style={styles.statusRow}>
                <View style={styles.onlineDot} />
                <Text style={styles.headerSubtitle}>Powered by Gemini</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={clearChat}
              activeOpacity={0.7}
            >
              <MaterialIcons name="delete-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Messages and Quick Prompts Container */}
        <View style={styles.messagesAndPromptsContainer}>
          {/* Chat Messages */}
          <ScrollView
            ref={scrollViewRef}
            style={styles.messagesContainer}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() =>
              scrollViewRef.current?.scrollToEnd({ animated: true })
            }
          >
            {messages.map((message) => (
              <View
                key={message.id}
                style={[
                  styles.messageWrapper,
                  message.isBot ? styles.botMessageWrapper : styles.userMessageWrapper,
                ]}
              >
                {message.isBot && (
                  <View style={styles.botAvatar}>
                    <MaterialIcons name="psychology" size={22} color="#21a02c" />
                  </View>
                )}
                <View
                  style={[
                    styles.messageBubble,
                    message.isBot ? styles.botBubble : styles.userBubble,
                  ]}
                >
                  <View style={styles.messageContent}>
                    <View style={styles.messageTextWrapper}>
                      <Text
                        style={[
                          styles.messageText,
                          message.isBot ? styles.botText : styles.userText,
                        ]}
                      >
                        {message.text}
                      </Text>
                      {message.isBot && message.id !== 1 && (
                        <TouchableOpacity
                          style={styles.speakerButton}
                          onPress={() => speakMessage(message.text)}
                          activeOpacity={0.7}
                        >
                          <MaterialIcons
                            name={isSpeaking ? "volume-off" : "volume-up"}
                            size={16}
                            color="#21a02c"
                          />
                        </TouchableOpacity>
                      )}
                    </View>
                    <Text
                      style={[
                        styles.timestamp,
                        message.isBot ? styles.botTimestamp : styles.userTimestamp,
                      ]}
                    >
                      {message.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Text>
                  </View>
                </View>
                {!message.isBot && (
                  <View style={styles.userAvatar}>
                    <MaterialIcons name="person" size={22} color="#fff" />
                  </View>
                )}
              </View>
            ))}

            {/* Loading Indicator */}
            {isLoading && (
              <View style={styles.loadingWrapper}>
                <View style={styles.botAvatar}>
                  <MaterialIcons name="psychology" size={22} color="#21a02c" />
                </View>
                <View style={[styles.messageBubble, styles.botBubble, styles.loadingBubble]}>
                  <ActivityIndicator size="small" color="#21a02c" />
                  <Text style={styles.loadingText}>Thinking...</Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Quick Prompts */}
          {!isLoading && messages.length <= 2 && (
            <View style={styles.quickPromptsWrapper}>
              <Text style={styles.quickPromptsTitle}>Quick Questions:</Text>
              <ScrollView
                horizontal
                style={styles.quickPromptsContainer}
                contentContainerStyle={styles.quickPromptsContent}
                showsHorizontalScrollIndicator={false}
              >
                {quickPrompts.map((prompt, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.quickPromptBtn}
                    onPress={() => handleQuickPrompt(prompt)}
                    activeOpacity={0.7}
                    disabled={isLoading}
                  >
                    <MaterialIcons name="lightbulb-outline" size={16} color="#21a02c" />
                    <Text style={styles.quickPromptText}>{prompt}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>

        {/* Input Area - Fixed at Bottom */}
        <View style={styles.inputContainer}>
          {isSpeaking && (
            <View style={styles.speakingIndicator}>
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <MaterialIcons name="volume-up" size={20} color="#21a02c" />
              </Animated.View>
              <Text style={styles.speakingText}>Speaking response...</Text>
            </View>
          )}
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Ask about fruits..."
              placeholderTextColor="#999"
              multiline
              maxLength={500}
              editable={!isLoading}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                (inputText.trim() === "" || isLoading) && styles.sendButtonDisabled,
              ]}
              onPress={handleSend}
              activeOpacity={0.7}
              disabled={inputText.trim() === "" || isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <MaterialIcons
                  name="send"
                  size={24}
                  color={inputText.trim() === "" ? "#ccc" : "#fff"}
                />
              )}
            </TouchableOpacity>
          </View>
          <Text style={styles.inputHint}>
            💡 Tip: Tap the speaker icon on bot messages to hear them read aloud
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  container: {
    flex: 1,
  },
  header: {
    backgroundColor: "#21a02c",
    paddingVertical: 16,
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  botIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#4ade80",
    marginRight: 6,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "500",
  },
  clearButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  messagesAndPromptsContainer: {
    flex: 1,
    paddingBottom: 100, // Space for fixed input container
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 8,
    width: "100%",
  },
  messageWrapper: {
    flexDirection: "row",
    marginBottom: 14,
    alignItems: "flex-start",
  },
  botMessageWrapper: {
    justifyContent: "flex-start",
    alignSelf: "flex-start",
  },
  userMessageWrapper: {
    justifyContent: "flex-end",
  },
  botAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    shadowColor: "#21a02c",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#21a02c",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  messageBubble: {
    maxWidth: "75%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  botBubble: {
    backgroundColor: "#fff",
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: "#f0f0f0",
    alignSelf: "flex-start",
  },
  userBubble: {
    backgroundColor: "#21a02c",
    borderBottomRightRadius: 6,
    alignSelf: "flex-end",
  },
  messageContent: {
    flex: 1,
  },
  messageTextWrapper: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
    flexShrink: 1,
    textAlign: "left",
  },
  botText: {
    color: "#1f2937",
  },
  userText: {
    color: "#fff",
  },
  speakerButton: {
    padding: 6,
    marginLeft: 8,
    borderRadius: 12,
    backgroundColor: "rgba(33, 160, 44, 0.08)",
    flexShrink: 0,
  },
  timestamp: {
    fontSize: 11,
    marginTop: 8,
    fontWeight: "400",
  },
  botTimestamp: {
    color: "#9ca3af",
  },
  userTimestamp: {
    color: "rgba(255,255,255,0.75)",
  },
  loadingWrapper: {
    flexDirection: "row",
    marginBottom: 14,
    alignItems: "flex-end",
  },
  loadingBubble: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    minWidth: 120,
  },
  loadingText: {
    marginLeft: 10,
    fontSize: 14,
    color: "#6b7280",
    fontWeight: "500",
  },
  quickPromptsWrapper: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    paddingTop: 12,
    paddingBottom: 20,
  },
  quickPromptsTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  quickPromptsContainer: {
    backgroundColor: "#fff",
  },
  quickPromptsContent: {
    paddingHorizontal: 16,
  },
  quickPromptBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: "#21a02c",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  quickPromptText: {
    color: "#21a02c",
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 6,
  },
  speakingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    backgroundColor: "rgba(33, 160, 44, 0.1)",
    borderRadius: 8,
    marginBottom: 8,
  },
  speakingText: {
    fontSize: 13,
    color: "#21a02c",
    fontWeight: "600",
    marginLeft: 8,
  },
  inputContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 8,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 8,
  },
  input: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 12,
    fontSize: 15,
    maxHeight: 100,
    marginRight: 10,
    color: "#222",
    borderWidth: 1.5,
    borderColor: "#e0e0e0",
  },
  inputHint: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    fontStyle: "italic",
    paddingHorizontal: 20,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#21a02c",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#21a02c",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  sendButtonDisabled: {
    backgroundColor: "#d1d5db",
    shadowOpacity: 0.1,
  },
});

