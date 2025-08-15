import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import api from '../utils/api';
import axios from 'axios';

interface User {
  id: string;
  username: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  token: null,
  loading: true,
  
  login: async (email: string, password: string) => {
    try {
      // Validate input
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      console.log('Making login request to:', `${api.defaults.baseURL}/auth/login`);
      
      const response = await api.post('/auth/login', 
        {
          email,
          password,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        }
      );

      console.log('Login response status:', response.status);

      if (!response.data || !response.data.token || !response.data.user) {
        throw new Error('Invalid response from server');
      }

      const { token, user } = response.data;
      
      await SecureStore.setItemAsync('token', token);
      await SecureStore.setItemAsync('user', JSON.stringify(user));
      
      set({ token, user });
    } catch (error) {
      console.error('Login error:', error);
      
      if (axios.isAxiosError(error)) {
        if (error.response) {
          // Server responded with error
          const message = error.response.data?.message || 
                         error.response.data?.error || 
                         'Login failed';
          throw new Error(message);
        } else if (error.request) {
          // No response received
          throw new Error('No response from server. Please check your connection.');
        } else {
          // Request setup error
          throw new Error(`Error: ${error.message}`);
        }
      }
      
      throw error instanceof Error ? error : new Error('Login failed. Please try again.');
    }
  },
  
  register: async (username: string, email: string, password: string) => {
    try {
      // Validate input
      if (!username || !email || !password) {
        throw new Error('All fields are required');
      }

      console.log('Making registration request to:', `${api.defaults.baseURL}/auth/register`);
      
      const response = await api.post('/auth/register', 
        {
          username,
          email,
          password,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        }
      );

      console.log('Registration response:', response.data);

      if (!response.data || !response.data.token || !response.data.user) {
        throw new Error('Invalid response from server');
      }

      const { token, user } = response.data;
      
      await SecureStore.setItemAsync('token', token);
      await SecureStore.setItemAsync('user', JSON.stringify(user));
      
      set({ token, user });
    } catch (error) {
      console.error('Registration error:', error);
      
      if (axios.isAxiosError(error)) {
        if (error.response) {
          // Server responded with error
          const message = error.response.data?.message || 
                         error.response.data?.error || 
                         'Registration failed';
          throw new Error(message);
        } else if (error.request) {
          // No response received
          throw new Error('No response from server. Please check your connection.');
        } else {
          // Request setup error
          throw new Error(`Error: ${error.message}`);
        }
      }
      
      throw error instanceof Error ? error : new Error('Registration failed. Please try again.');
    }
  },
  
  logout: async () => {
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('user');
    set({ token: null, user: null });
  },
  
  checkAuth: async () => {
    try {
      const token = await SecureStore.getItemAsync('token');
      const userStr = await SecureStore.getItemAsync('user');
      
      if (token && userStr) {
        const user = JSON.parse(userStr);
        set({ token, user, loading: false });
      } else {
        set({ loading: false });
      }
    } catch (error) {
      set({ loading: false });
    }
  },
}));
