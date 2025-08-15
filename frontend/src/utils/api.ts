import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const API_PORT = '5000';

const getBaseUrl = () => {
  if (Platform.OS === 'android') {
    // For Android Emulator in development
    return `http://10.0.2.2:${API_PORT}/api`;
  }
  
  if (Platform.OS === 'ios') {
    return `http://localhost:${API_PORT}/api`;
  }

  // For web browser
  return process.env.NODE_ENV === 'development' 
    ? `http://localhost:${API_PORT}/api`
    : '/api';
};

const API_URL = getBaseUrl();

console.log('API URL:', API_URL); // Debugging line

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000, // 15 second timeout
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  validateStatus: function (status) {
    return status >= 200 && status < 500; // Handle only server errors automatically
  }
});

// Debug interceptor
api.interceptors.request.use(
  (config) => {
    console.log('🚀 Request:', {
      url: config.url,
      method: config.method,
      headers: config.headers,
      data: config.data,
    });
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log('✅ Response:', {
      url: response.config.url,
      status: response.status,
      data: response.data,
    });
    return response;
  },
  (error) => {
    console.error('❌ Response Error:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    return Promise.reject(error);
  }
);

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle token expiration
      SecureStore.deleteItemAsync('token');
      SecureStore.deleteItemAsync('user');
    }
    return Promise.reject(error);
  }
);

export default api;
