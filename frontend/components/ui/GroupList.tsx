import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { useGroups } from '@store/groups';
import { useRouter } from 'expo-router';

export const GroupList = () => {
  const { groups, loading, fetchGroups } = useGroups();
  const router = useRouter();

  React.useEffect(() => {
    fetchGroups().catch(console.error);
  }, [fetchGroups]);

  const navigateToChat = (groupId: string) => {
    router.push(`/chat/${groupId}`);
  };

  if (loading && groups.length === 0) {
    return (
      <View style={styles.container}>
        <Text>Loading groups...</Text>
      </View>
    );
  }

  if (groups.length === 0) {
    return (
      <View style={styles.container}>
        <Text>No groups found</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => router.push({
            pathname: '/groups/create' as any
          })}
        >
          <Text style={styles.createButtonText}>Create Group</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={groups}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.groupItem}
            onPress={() => navigateToChat(item._id)}
          >
            <Text style={styles.groupName}>{item.name}</Text>
            <Text style={styles.memberCount}>
              {item.members.length} members
            </Text>
          </TouchableOpacity>
        )}
        ListHeaderComponent={
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => router.push({
              pathname: '/groups/create' as any
            })}
          >
            <Text style={styles.createButtonText}>Create Group</Text>
          </TouchableOpacity>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  groupItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  groupName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  memberCount: {
    fontSize: 14,
    color: '#666',
  },
  createButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
