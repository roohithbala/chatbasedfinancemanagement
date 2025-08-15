import React from 'react';
import { View, StyleSheet } from 'react-native';
import { GroupList } from '@components/ui/GroupList';

export default function Groups() {
  return (
    <View style={styles.container}>
      <GroupList />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
