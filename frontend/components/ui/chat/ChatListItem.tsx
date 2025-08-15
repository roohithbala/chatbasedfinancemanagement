import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';

interface ChatListItemProps {
  group: {
    _id: string;
    name: string;
    type: 'DIRECT' | 'GROUP';
    members: Array<{
      _id: string;
      username: string;
    }>;
    lastMessage?: {
      content: string;
      createdAt: string;
    };
  };
}

export const ChatListItem: React.FC<ChatListItemProps> = ({ group }) => {
  const router = useRouter();

  const handlePress = () => {
    router.push(`/chat/${group._id}`);
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const now = new Date();
    
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    return date.toLocaleDateString();
  };

  const getAvatarLabel = () => {
    if (group.type === 'DIRECT') {
      return group.members[0]?.username.charAt(0).toUpperCase() || 'U';
    }
    return group.name.charAt(0).toUpperCase();
  };

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{getAvatarLabel()}</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>
            {group.type === 'DIRECT'
              ? group.members[0]?.username
              : group.name}
          </Text>
          {group.lastMessage && (
            <Text style={styles.time}>
              {formatTime(group.lastMessage.createdAt)}
            </Text>
          )}
        </View>
        {group.lastMessage && (
          <Text style={styles.message} numberOfLines={1}>
            {group.lastMessage.content}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    backgroundColor: '#FFF',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    flex: 1,
    marginRight: 8,
  },
  time: {
    fontSize: 12,
    color: '#666',
  },
  message: {
    fontSize: 14,
    color: '#666',
  },
});
