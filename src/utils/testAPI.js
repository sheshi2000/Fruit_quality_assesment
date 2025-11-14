// API Testing Utility
import { API_BASE_URL } from '../config/api';

/**
 * Test if the backend API is accessible and healthy
 */
export const testAPIConnection = async () => {
  try {
    console.log('🔍 Testing API connection...');
    console.log('📍 API URL:', API_BASE_URL);
    
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    const data = await response.json();
    
    console.log('✅ API Response:', data);
    
    if (data.status === 'healthy') {
      console.log('✅ Backend is healthy and ready!');
      return { success: true, data };
    } else if (data.status === 'initializing') {
      console.log('⏳ Backend is still initializing...');
      return { success: false, message: 'Backend is initializing', data };
    } else {
      console.log('❌ Backend has an error');
      return { success: false, message: 'Backend error', data };
    }
  } catch (error) {
    console.error('❌ API Connection Error:', error);
    return { 
      success: false, 
      message: error.message,
      error: error.toString() 
    };
  }
};

/**
 * Get API information
 */
export const getAPIInfo = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/`);
    const data = await response.json();
    console.log('📋 API Info:', data);
    return { success: true, data };
  } catch (error) {
    console.error('❌ Error getting API info:', error);
    return { success: false, error: error.message };
  }
};
