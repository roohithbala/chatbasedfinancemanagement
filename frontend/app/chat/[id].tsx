import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useGlobalSearchParams } from 'expo-router';
import { ChatInput } from '@components/ui/chat/ChatInput';
import { MessageList } from '@components/ui/chat/MessageList';
import { useChat } from '@store/chat';

export default function ChatRoom() {
  const { id } = useGlobalSearchParams();
  const { connect, disconnect, joinRoom } = useChat();

  useEffect(() => {
    if (id) {
      connect(id as string);
      joinRoom(id as string);
    }
    return () => {
      disconnect();
    };
  }, [id]);

  if (!id) {
    return null;
  }

  return (
    <View style={styles.container}>
      <MessageList groupId={id as string} />
      <ChatInput groupId={id as string} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
