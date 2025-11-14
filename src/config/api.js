// Backend API Configuration
// 🌐 PUBLIC URL: https://miry-lorna-horizonless.ngrok-free.dev
export const API_BASE_URL = "https://miry-lorna-horizonless.ngrok-free.dev";

// API Endpoints
export const API_ENDPOINTS = {
  health: `${API_BASE_URL}/health`,
  predict: `${API_BASE_URL}/predict`, // 📊 Standard Endpoint
  predictBase64: `${API_BASE_URL}/predict_base64`,
  predictAdvanced: `${API_BASE_URL}/predict_advanced`, // 🎯 ENSEMBLE ENDPOINT - USE THIS!
  models: `${API_BASE_URL}/models`,
};
