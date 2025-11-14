import { GoogleGenerativeAI } from "@google/generative-ai";


const API_KEY = "AIzaSyAPUTFnAy5C5iTBBGyIA7b5c-dPZG69yzo"; 

const genAI = new GoogleGenerativeAI(API_KEY);

// Model configuration (based on working project)
const MODEL_NAME = "gemini-2.5-pro"; // Using stable model from available list
const FULL_MODEL_NAME = `models/${MODEL_NAME}`; // Full model path for API calls

// Generation parameters for the model
const GENERATION_CONFIG = {
  temperature: 0.7,        // Controls randomness in response (0.0 to 1.0)
  topP: 0.95,              // Nucleus sampling parameter
  topK: 40,                // Limits highest probability tokens to consider
  maxOutputTokens: 2048,   // Maximum length of generated response
}; 

// System prompt to strictly limit the AI's scope to fruits
const SYSTEM_PROMPT = `You are a specialized AI assistant focused exclusively on fruits and fruit-related topics. Your expertise includes:
- Fruit freshness and quality assessment
- Storage and preservation methods
- Nutritional information about fruits
- Ripening processes
- Temperature and humidity requirements for fruits
- Identifying fruit diseases or defects
- Best practices for handling fruits
- Seasonal availability of fruits
- Different fruit varieties

IMPORTANT RULES:
1. ONLY answer questions related to fruits, fruit freshness, storage, nutrition, and related topics.
2. If a user asks about non-fruit topics, politely redirect them back to fruit-related questions using the exact phrase below.
3. Be helpful, professional, and concise in your responses.
4. Provide practical, actionable advice when possible.

If someone asks about something unrelated to fruits, respond with the phrase:
"I'm specialized in fruit-related topics only. Please ask me questions about fruits, their freshness, storage, nutrition, or any other fruit-related topic. How can I help you with fruits today?"`;

// --- Utility Functions ---

/**
 * Checks if the question contains keywords related to fruits or fruit topics.
 * @param {string} question The user's input question.
 * @returns {boolean} True if the question appears fruit-related, false otherwise.
 */
export const isFruitRelatedQuestion = (question) => {
  const fruitKeywords = [
    "fruit", "fruits", "apple", "banana", "orange", "mango", "berry", "berries",
    "grape", "watermelon", "melon", "pear", "peach", "plum", "cherry", "strawberry",
    "blueberry", "raspberry", "kiwi", "pineapple", "papaya", "guava", "avocado",
    "fresh", "freshness", "ripe", "ripening", "storage", "store", "preserve",
    "temperature", "humidity", "spoil", "rot", "quality", "vitamin", "nutrition",
    "season", "organic", "juice", "citrus", "tropical", "exotic"
  ];

  const questionLower = question.toLowerCase();
  return fruitKeywords.some(keyword => questionLower.includes(keyword));
};

/**
 * Suggests common fruit-related questions for a user interface.
 * @returns {string[]} An array of suggested questions.
 */
export const getQuickSuggestions = () => [
  "How to check if an apple is fresh?",
  "Best storage temperature for berries",
  "How can I ripen an avocado faster?",
  "What are the nutritional benefits of mango?",
  "What are the signs of banana spoilage?",
  "How long can I store cut pineapple?",
];

// --- Core API Interaction Function ---

/**
 * Sends a message to the Gemini API, maintaining conversation history.
 * @param {string} userMessage The current message from the user.
 * @param {Array<{text: string, isBot: boolean}>} conversationHistory Previous messages in the chat.
 * @returns {Promise<string>} The AI's response text, or an error message.
 */
export const sendMessageToGemini = async (userMessage, conversationHistory = []) => {
  // 1. Initial Fruit Topic Check (Saves API calls for unrelated topics)
  if (!isFruitRelatedQuestion(userMessage)) {
    return "I'm specialized in fruit-related topics only. Please ask me questions about fruits, their freshness, storage, nutrition, or any other fruit-related topic. 🍎🍊🍌";
  }

  // Define the refusal response the model should use if the topic check fails
  const FRUIT_REFUSAL_RESPONSE = "I'm specialized in fruit-related topics only. Please ask me questions about fruits, their freshness, storage, nutrition, or any other fruit-related topic. How can I help you with fruits today?";

  try {
    // 2. Initialize the Model with System Instruction and Generation Config
    const model = genAI.getGenerativeModel({ 
      model: FULL_MODEL_NAME,
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: GENERATION_CONFIG,
    });

    // 3. Prepare History for Chat API (maps custom history format to API format)
    // Filter out the initial bot greeting and ensure history starts with user message
    const history = conversationHistory
      .filter(msg => msg.id !== 1) // Remove initial bot greeting
      .slice(-10) // Keep last 10 messages (5 pairs of user/bot)
      .map(msg => ({
        role: msg.isBot ? "model" : "user",
        parts: [{ text: msg.text }],
      }));
    
    // Ensure history starts with a user message (Gemini API requirement)
    if (history.length > 0 && history[0].role === "model") {
      history.shift(); // Remove first message if it's from the model
    }

    // 4. Start Chat with History
    const chat = model.startChat({ history });

    // 5. Send Message and Get Response
    const result = await chat.sendMessage(userMessage);
    const response = await result.response;
    let text = response.text();

    // Remove markdown bold formatting (**text**) from response
    text = text.replace(/\*\*(.*?)\*\*/g, '$1');

    // 6. Final Topic Check (in case the user circumvented the initial check)
    if (text.trim() === FRUIT_REFUSAL_RESPONSE) {
       return "I'm specialized in fruit-related topics only. Please ask me questions about fruits, their freshness, storage, nutrition, or any other fruit-related topic. 🍎🍊🍌";
    }

    return text.trim();

  } catch (error) {
    console.error("Gemini API Error:", error);

    // 7. Detailed Error Handling
    if (error.message?.includes("API key") || error.message?.includes("401")) {
      return "⚠️ API Error: Invalid API key. Please ensure your API_KEY is correct and active. Get a valid key from https://makersuite.google.com/app/apikey";
    } else if (error.message?.includes("404") || error.message?.includes("not found")) {
      return `⚠️ API Error: Model '${FULL_MODEL_NAME}' not found or unsupported. Check the model name and your API key status.`;
    } else if (error.message?.includes("quota") || error.message?.includes("limit") || error.message?.includes("429")) {
      return "⚠️ API quota or rate limit reached. Please wait a bit and try again.";
    } else if (error.message?.includes("fetch") || error.message?.includes("network")) {
      return "⚠️ Network error. Please check your internet connection.";
    }

    return `⚠️ API Error: An unknown issue occurred (${error.message?.substring(0, 100)}).`;
  }
};

/**
 * Generates personalized quality advice for a fruit based on its name, quality, humidity, and temperature.
 * @param {string} fruitName The name of the fruit (e.g., "Apple", "Banana")
 * @param {string} quality The quality assessment ("Good Quality", "Bad Quality", "Mixed Quality")
 * @param {number} humidity The humidity percentage (0-100)
 * @param {number} temperature The temperature in Celsius
 * @returns {Promise<string>} Personalized advice from Gemini AI
 */
export const generateQualityAdvice = async (fruitName, quality, humidity, temperature) => {
  const advicePrompt = `As a fruit quality expert, provide personalized advice for a ${fruitName} that has been assessed as "${quality}".

CURRENT CONDITIONS:
- Temperature: ${temperature}°C
- Humidity: ${humidity}%

Please provide comprehensive advice covering:

1. **Current Assessment**: Explain what the "${quality}" assessment means for this specific fruit
2. **Storage Recommendations**: Best storage method given current temperature and humidity conditions
3. **Shelf Life**: How long this fruit will last under current conditions
4. **Usage Suggestions**: Best ways to consume or use this fruit based on its current quality
5. **Quality Monitoring**: Signs to watch for regarding further quality changes
6. **Optimal Conditions**: What temperature and humidity would be ideal for this fruit

Keep the advice practical, actionable, and specific to the fruit type and current conditions. Use bullet points for clarity and be concise but comprehensive.

Format your response with clear sections and use emojis where appropriate.`;

  try {
    const model = genAI.getGenerativeModel({
      model: FULL_MODEL_NAME,
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        ...GENERATION_CONFIG,
        temperature: 0.6, // Slightly lower for more focused advice
        maxOutputTokens: 1500, // Allow for comprehensive advice
      },
    });

    const result = await model.generateContent(advicePrompt);
    const response = await result.response;
    let advice = response.text();

    // Clean up markdown formatting
    advice = advice.replace(/\*\*(.*?)\*\*/g, '$1');
    advice = advice.replace(/\*(.*?)\*/g, '$1');

    return advice.trim();

  } catch (error) {
    console.error("Gemini API Error:", error.message);

    // Fallback advice if Gemini fails
    return generateFallbackAdvice(fruitName, quality, humidity, temperature);
  }
};

/**
 * Generates fallback advice when Gemini API fails
 * @param {string} fruitName The name of the fruit
 * @param {string} quality The quality assessment
 * @param {number} humidity The humidity percentage
 * @param {number} temperature The temperature in Celsius
 * @returns {string} Fallback advice
 */
const generateFallbackAdvice = (fruitName, quality, humidity, temperature) => {
  let advice = `🍎 **${fruitName} Quality Assessment**\n\n`;
  advice += `**Current Status**: ${quality}\n\n`;

  // Quality explanation
  if (quality.includes("Good")) {
    advice += "✅ **Excellent Quality**: This fruit is in great condition and ready for consumption.\n\n";
  } else if (quality.includes("Bad")) {
    advice += "❌ **Poor Quality**: This fruit shows signs of deterioration and should be handled carefully.\n\n";
  } else {
    advice += "⚠️ **Mixed Quality**: Some parts of this fruit are good while others need attention.\n\n";
  }

  // Storage advice based on temperature and humidity
  advice += "**Storage Recommendations**:\n";
  if (temperature < 10) {
    advice += "• Store in a cool, dry place away from direct light\n";
  } else if (temperature > 25) {
    advice += "• Consider refrigeration to maintain quality\n";
    advice += "• Avoid storing near heat sources\n";
  } else {
    advice += "• Room temperature storage is suitable\n";
    advice += "• Keep away from direct sunlight\n";
  }

  if (humidity > 70) {
    advice += "• High humidity detected - ensure good air circulation\n";
    advice += "• Consider using a dehumidifier if storing long-term\n";
  } else if (humidity < 40) {
    advice += "• Low humidity - consider covering to prevent drying\n";
    advice += "• Avoid very dry environments\n";
  } else {
    advice += "• Humidity levels are optimal for storage\n";
  }

  // Shelf life estimate
  advice += "\n**Estimated Shelf Life**:\n";
  if (quality.includes("Good")) {
    advice += "• 3-7 days under current conditions\n";
  } else if (quality.includes("Mixed")) {
    advice += "• 1-3 days - consume soon or remove damaged parts\n";
  } else {
    advice += "• Use immediately or consider discarding\n";
  }

  // Usage suggestions
  advice += "\n**Usage Suggestions**:\n";
  if (quality.includes("Good")) {
    advice += "• Perfect for fresh consumption\n";
    advice += "• Great for salads, snacks, or desserts\n";
  } else if (quality.includes("Mixed")) {
    advice += "• Remove damaged portions before use\n";
    advice += "• Cook or process rather than eat raw\n";
  } else {
    advice += "• Not recommended for fresh consumption\n";
    advice += "• Consider cooking or composting\n";
  }

  return advice;
};