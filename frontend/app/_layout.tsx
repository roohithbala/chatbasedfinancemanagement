import { Stack } from 'expo-router';
import { useAuth } from '../src/store/auth';
import { useEffect } from 'react';

export default function Layout() {
  const { checkAuth } = useAuth();

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#007AFF',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="login"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="register"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="groups"
        options={{
          title: 'Groups',
        }}
      />
      <Stack.Screen
        name="chat/[id]"
        options={{
          title: 'Chat',
        }}
      />
    </Stack>
  );
}
