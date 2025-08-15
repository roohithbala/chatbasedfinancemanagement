import { create } from 'zustand';
import axios from 'axios';
import api from '../utils/api';

interface Bill {
  _id: string;
  amount: number;
  description: string;
  groupId: string;
  createdBy: {
    _id: string;
    username: string;
  };
  splitType: 'EQUAL' | 'CUSTOM';
  participants: Array<{
    _id: string;
    username: string;
  }>;
  shares: Array<{
    user: {
      _id: string;
      username: string;
    };
    amount: number;
    status: 'PENDING' | 'PAID';
  }>;
  createdAt: string;
}

interface BillState {
  bills: Record<string, Bill[]>;
  loading: boolean;
  createBill: (data: {
    amount: number;
    description: string;
    groupId: string;
    splitType: 'EQUAL' | 'CUSTOM';
    participants: string[];
    shares?: Array<{ userId: string; amount: number }>;
  }) => Promise<Bill>;
  getBillsForGroup: (groupId: string) => Promise<void>;
  markBillAsPaid: (billId: string) => Promise<void>;
  processNaturalLanguage: (text: string, groupId: string) => Promise<Bill>;
}

import * as SecureStore from 'expo-secure-store';
import { AxiosError } from 'axios';

interface ApiError {
  message: string;
  error?: string;
}

export const useBills = create<BillState>((set, get) => ({
  bills: {},
  loading: false,

  createBill: async (data) => {
    try {
      const response = await api.post('/bill', data);

      const bill = response.data.bill;
      set((state) => ({
        bills: {
          ...state.bills,
          [data.groupId]: [bill, ...(state.bills[data.groupId] || [])],
        },
      }));

      return bill;
    } catch (error) {
      if (error instanceof AxiosError && error.response?.data) {
        const apiError = error.response.data as ApiError;
        throw new Error(apiError.message || 'Failed to create bill');
      }
      throw new Error('Failed to create bill');
    }
  },

  getBillsForGroup: async (groupId: string) => {
    try {
      set({ loading: true });
      const response = await api.get(`/bill/group/${groupId}`);

      set((state) => ({
        bills: {
          ...state.bills,
          [groupId]: response.data,
        },
        loading: false,
      }));
    } catch (error) {
      set({ loading: false });
      if (error instanceof AxiosError && error.response?.data) {
        const apiError = error.response.data as ApiError;
        throw new Error(apiError.message || 'Failed to fetch bills');
      }
      throw new Error('Failed to fetch bills');
    }
  },

  markBillAsPaid: async (billId: string) => {
    try {
      const response = await api.patch(`/bill/${billId}/pay`, {});

      const updatedBill = response.data;
      set((state) => ({
        bills: Object.fromEntries(
          Object.entries(state.bills).map(([groupId, bills]) => [
            groupId,
            bills.map((bill) =>
              bill._id === updatedBill._id ? updatedBill : bill
            ),
          ])
        ),
      }));
    } catch (error) {
      if (error instanceof AxiosError && error.response?.data) {
        const apiError = error.response.data as ApiError;
        throw new Error(apiError.message || 'Failed to mark bill as paid');
      }
      throw new Error('Failed to mark bill as paid');
    }
  },

  processNaturalLanguage: async (text: string, groupId: string) => {
    try {
      const response = await api.post('/bill/process-text', {
        text,
        groupId,
      });

      const bill = response.data;
      set((state) => ({
        bills: {
          ...state.bills,
          [groupId]: [bill, ...(state.bills[groupId] || [])],
        },
      }));

      return bill;
    } catch (error) {
      throw new Error(
        error instanceof AxiosError && error.response?.data 
          ? (error.response.data as ApiError).message 
          : 'Failed to process bill from text'
      );
    }
  },
}));
