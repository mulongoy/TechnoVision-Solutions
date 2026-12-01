
import { Redirect, type Href } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  View,
} from 'react-native';

const CLE_SESSION = 'technovision_session';

export default function Index() {
  const [session, setSession] = useState<boolean | null>(null);

  useEffect(() => {
    async function verifierSession() {
      try {
        let token: string | null = null;

        if (Platform.OS === 'web') {
          token = localStorage.getItem(CLE_SESSION);
        } else {
          token = await SecureStore.getItemAsync(CLE_SESSION);
        }

        setSession(!!token);
      } catch {
        setSession(false);
      }
    }

    verifierSession();
  }, []);

  if (session === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#123B63" />
      </View>
    );
  }

  return (
    <Redirect
      href={(session ? '/(tabs)' : '/login') as Href}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F5F9',
  },
});
