import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useAuth } from '@store/auth';
import { useBills } from '@store/bills';

interface MessageBubbleProps {
  message: {
    _id: string;
    content: string;
    sender: {
      _id: string;
      username: string;
    };
    type: 'TEXT' | 'BILL_SPLIT' | 'PAYMENT_REQUEST';
    billId?: string;
    createdAt: string;
  };
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const { user } = useAuth();
  const { markBillAsPaid } = useBills();
  const isOwnMessage = message.sender._id === user?.id;

  const handleBillAction = async () => {
    if (message.type === 'BILL_SPLIT' && message.billId) {
      Alert.alert(
        'Pay Bill',
        'Would you like to mark this bill as paid?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Mark as Paid',
            onPress: async () => {
              try {
                await markBillAsPaid(message.billId!);
                Alert.alert('Success', 'Bill marked as paid!');
              } catch (error) {
                Alert.alert('Error', 'Failed to mark bill as paid');
              }
            },
          },
        ]
      );
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        isOwnMessage ? styles.ownMessage : styles.otherMessage,
      ]}
      onPress={message.type === 'BILL_SPLIT' ? handleBillAction : undefined}
      disabled={message.type === 'TEXT'}
    >
      {!isOwnMessage && (
        <Text style={styles.username}>{message.sender.username}</Text>
      )}
      <View
        style={[
          styles.bubble,
          isOwnMessage ? styles.ownBubble : styles.otherBubble,
          message.type === 'BILL_SPLIT' && styles.billBubble,
        ]}
      >
        <Text
          style={[
            styles.message,
            isOwnMessage ? styles.ownMessageText : styles.otherMessageText,
          ]}
        >
          {message.content}
        </Text>
        <Text
          style={[
            styles.time,
            isOwnMessage ? styles.ownMessageText : styles.otherMessageText,
          ]}
        >
          {formatTime(message.createdAt)}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 5,
    marginHorizontal: 10,
    maxWidth: '80%',
  },
  ownMessage: {
    alignSelf: 'flex-end',
  },
  otherMessage: {
    alignSelf: 'flex-start',
  },
  username: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
    marginLeft: 12,
  },
  bubble: {
    borderRadius: 20,
    padding: 12,
  },
  ownBubble: {
    backgroundColor: '#007AFF',
  },
  otherBubble: {
    backgroundColor: '#E9E9EB',
  },
  billBubble: {
    backgroundColor: '#34C759',
  },
  message: {
    fontSize: 16,
    marginBottom: 4,
  },
  ownMessageText: {
    color: '#FFF',
  },
  otherMessageText: {
    color: '#000',
  },
  time: {
    fontSize: 11,
    alignSelf: 'flex-end',
  },
});
