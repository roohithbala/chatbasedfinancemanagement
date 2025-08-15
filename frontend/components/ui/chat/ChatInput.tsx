import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useChat } from '@store/chat';
import { useBills } from '@store/bills';

interface ChatInputProps {
  groupId: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({ groupId }) => {
  const [message, setMessage] = useState('');
  const { sendMessage } = useChat();
  const { processNaturalLanguage } = useBills();

  const handleSend = async () => {
    if (!message.trim()) return;

    // Check if the message contains bill-related keywords
    const billKeywords = ['split', 'bill', 'pay', 'share', '$'];
    const containsBillKeywords = billKeywords.some(keyword =>
      message.toLowerCase().includes(keyword)
    );

    if (containsBillKeywords) {
      try {
        await processNaturalLanguage(message, groupId);
      } catch (error) {
        console.error('Failed to process bill:', error);
      }
    }

    sendMessage({
      content: message,
      groupId,
    });

    setMessage('');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
      style={styles.container}
    >
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={message}
          onChangeText={setMessage}
          placeholder="Type a message..."
          placeholderTextColor="#666"
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={styles.sendButton}
          onPress={handleSend}
          disabled={!message.trim()}
        >
          <Ionicons
            name="send"
            size={24}
            color={message.trim() ? '#007AFF' : '#666'}
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    backgroundColor: '#FFF',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: '#F1F1F1',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    fontSize: 16,
    color: '#000',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
