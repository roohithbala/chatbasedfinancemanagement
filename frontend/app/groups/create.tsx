import React from 'react';
import CreateGroup from '@/src/components/ui/CreateGroup';
import { Stack } from 'expo-router';

export default function CreateGroupScreen() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Create Group',
        }}
      />
      <CreateGroup />
    </>
  );
}
