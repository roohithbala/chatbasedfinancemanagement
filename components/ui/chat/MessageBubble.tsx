import { View, Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';

interface MessageBubbleProps {
  message: string;
  isOwn: boolean;
  timestamp: string;
}

export function MessageBubble({ message, isOwn, timestamp }: MessageBubbleProps) {
  return (
    <View style={[styles.container, isOwn ? styles.ownMessage : styles.otherMessage]}>
      <BlurView intensity={20} style={styles.bubble}>
        <Text style={[styles.messageText, isOwn ? styles.ownMessageText : styles.otherMessageText]}>
          {message}
        </Text>
        <Text style={styles.timestamp}>{timestamp}</Text>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    maxWidth: '80%',
    marginVertical: 4,
    marginHorizontal: 12,
  },
  ownMessage: {
    alignSelf: 'flex-end',
  },
  otherMessage: {
    alignSelf: 'flex-start',
  },
  bubble: {
    borderRadius: 20,
    padding: 12,
    overflow: 'hidden',
  },
  messageText: {
    fontSize: 16,
    marginBottom: 4,
  },
  ownMessageText: {
    color: '#000',
  },
  otherMessageText: {
    color: '#000',
  },
  timestamp: {
    fontSize: 12,
    color: '#666',
    alignSelf: 'flex-end',
  },
});
