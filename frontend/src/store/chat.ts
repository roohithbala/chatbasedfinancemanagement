import socketIOClient from 'socket.io-client';
import { create } from 'zustand';

const SOCKET_URL = 'http://localhost:5000';

interface Message {
  _id: string;
  content: string;
  sender: {
    _id: string;
    username: string;
  };
  type: 'TEXT' | 'BILL_SPLIT' | 'PAYMENT_REQUEST';
  billId?: string;
  groupId: string;
  createdAt: string;
}

interface ChatState {
  socket: ReturnType<typeof socketIOClient> | null;
  messages: Record<string, Message[]>;
  connect: (token: string) => void;
  disconnect: () => void;
  joinRoom: (roomId: string) => void;
  sendMessage: (message: { content: string; groupId: string }) => void;
  addMessage: (message: Message) => void;
}

export const useChat = create<ChatState>((set, get) => ({
  socket: null,
  messages: {},

  connect: (token: string) => {
    const socket = socketIOClient(SOCKET_URL, {
      auth: {
        token,
      },
    });

    socket.on('receive_message', (message: Message) => {
      get().addMessage(message);
    });

    set({ socket });
  },

  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  },

  joinRoom: (roomId: string) => {
    const { socket } = get();
    if (socket) {
      socket.emit('join_room', roomId);
    }
  },

  sendMessage: (message: { content: string; groupId: string }) => {
    const { socket } = get();
    if (socket) {
      try {
        socket.emit('send_message', message, (error: any) => {
          if (error) {
            throw new Error(error.message || 'Failed to send message');
          }
        });
      } catch (error) {
        if (error instanceof Error) {
          throw error;
        }
        throw new Error('Failed to send message');
      }
    }
  },

  addMessage: (message: Message) => {
    set((state: ChatState) => ({
      messages: {
        ...state.messages,
        [message.groupId]: [
          message,
          ...(state.messages[message.groupId] || []),
        ],
      },
    }));
  },
}));
