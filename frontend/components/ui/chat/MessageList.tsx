import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { MessageBubble } from './MessageBubble';
import { useChat } from '../../../src/store/chat';

interface MessageListProps {
  groupId: string;
}

export const MessageList: React.FC<MessageListProps> = ({ groupId }) => {
  const { messages } = useChat();
  const groupMessages = messages[groupId] || [];

  return (
    <FlatList
      style={styles.container}
      data={groupMessages}
      keyExtractor={(item) => item._id}
      renderItem={({ item }) => <MessageBubble message={item} />}
      inverted
      contentContainerStyle={styles.contentContainer}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  contentContainer: {
    paddingVertical: 16,
  },
});
