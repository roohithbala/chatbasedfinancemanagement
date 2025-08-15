import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import { useAuth } from '../src/store/auth';

export default function Index() {
  const { token, checkAuth } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    checkAuth().then(() => {
      if (token) {
        router.replace('/groups');
      } else {
        router.replace('/login');
      }
    });
  }, [token, router, segments]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#007AFF" />
    </View>
  );
}
