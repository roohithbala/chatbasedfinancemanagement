import { create } from 'zustand';
import axios from 'axios';
import api from '../utils/api';

const API_URL = 'http://localhost:5000/api';

interface Member {
  _id: string;
  username: string;
  email: string;
}

interface Group {
  _id: string;
  name: string;
  members: Member[];
  createdAt: string;
}

interface GroupState {
  groups: Group[];
  loading: boolean;
  createGroup: (name: string, memberEmails: string[]) => Promise<void>;
  fetchGroups: () => Promise<void>;
  addMemberToGroup: (groupId: string, email: string) => Promise<void>;
  removeMemberFromGroup: (groupId: string, memberId: string) => Promise<void>;
}

export const useGroups = create<GroupState>((set, get) => ({
  groups: [],
  loading: false,

  createGroup: async (name: string, memberEmails: string[]) => {
    try {
      set({ loading: true });
      const response = await api.post('/groups', { 
        name, 
        members: memberEmails 
      });

      set((state) => ({
        groups: [...state.groups, response.data],
        loading: false,
      }));
    } catch (error) {
      set({ loading: false });
      if (error instanceof Error) {
        if (axios.isAxiosError(error) && error.response?.data) {
          throw new Error(error.response.data.message || 'Failed to create group');
        }
        throw error;
      }
      throw new Error('Failed to create group');
    }
  },

  fetchGroups: async () => {
    try {
      set({ loading: true });
      const response = await api.get('/groups');

      set({ groups: response.data, loading: false });
    } catch (error) {
      set({ loading: false });
      if (error instanceof Error) {
        if (axios.isAxiosError(error) && error.response?.data) {
          throw new Error(error.response.data.message || 'Failed to fetch groups');
        }
        throw error;
      }
      throw new Error('Failed to fetch groups');
    }
  },

  addMemberToGroup: async (groupId: string, email: string) => {
    try {
      set({ loading: true });
      const response = await api.post(`/groups/${groupId}/members`, { email });

      set((state) => ({
        groups: state.groups.map((group) =>
          group._id === groupId ? response.data : group
        ),
        loading: false,
      }));
    } catch (error) {
      set({ loading: false });
      if (error instanceof Error) {
        if (axios.isAxiosError(error) && error.response?.data) {
          throw new Error(error.response.data.message || 'Failed to add member');
        }
        throw error;
      }
      throw new Error('Failed to add member');
    }
  },

  removeMemberFromGroup: async (groupId: string, memberId: string) => {
    try {
      set({ loading: true });
      await api.delete(`/groups/${groupId}/members/${memberId}`);

      set((state) => ({
        groups: state.groups.map((group) =>
          group._id === groupId
            ? {
                ...group,
                members: group.members.filter(
                  (member) => member._id !== memberId
                ),
              }
            : group
        ),
        loading: false,
      }));
    } catch (error) {
      set({ loading: false });
      if (error instanceof Error) {
        if (axios.isAxiosError(error) && error.response?.data) {
          throw new Error(error.response.data.message || 'Failed to remove member');
        }
        throw error;
      }
      throw new Error('Failed to remove member');
    }
  },
}));
