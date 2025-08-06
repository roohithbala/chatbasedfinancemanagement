import { View, FlatList, StyleSheet } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MessageBubble } from '../../components/ui/chat/MessageBubble';
import { ChatInput } from '../../components/ui/chat/ChatInput';

// Dummy data for demonstration
const messages = [
  {
    id: '1',
    text: 'Hey there!',
    timestamp: '10:30 AM',
    isOwn: false,
  },
  {
    id: '2',
    text: 'Hi! How are you?',
    timestamp: '10:31 AM',
    isOwn: true,
  },
  {
    id: '3',
    text: "I'm doing great, thanks for asking!",
    timestamp: '10:32 AM',
    isOwn: false,
  },
  // Add more messages as needed
];

export default function ChatRoom() {
  const { id } = useLocalSearchParams();
  
  const handleSendMessage = (message: string) => {
    // Here you would typically implement sending the message
    console.log('Sending message:', message);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Stack.Screen
        options={{
          title: 'Chat',
          headerStyle: {
            backgroundColor: '#007AFF',
          },
          headerTintColor: '#fff',
        }}
      />
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MessageBubble
            message={item.text}
            timestamp={item.timestamp}
            isOwn={item.isOwn}
          />
        )}
        style={styles.list}
        inverted
      />
      <ChatInput onSend={handleSendMessage} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  list: {
    flex: 1,
  },
});
