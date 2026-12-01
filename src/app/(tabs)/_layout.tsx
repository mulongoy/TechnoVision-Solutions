
import {
  Redirect,
  Tabs,
  useRouter,
} from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const CLE_SESSION = 'technovision_session';

export default function TabLayout() {
  const router = useRouter();
  const [session, setSession] = useState<boolean | null>(null);

  useEffect(() => {
    async function verifierSession() {
      try {
        let token: string | null;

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

  async function seDeconnecter() {
    try {
      if (Platform.OS === 'web') {
        localStorage.removeItem(CLE_SESSION);
      } else {
        await SecureStore.deleteItemAsync(CLE_SESSION);
      }

      setSession(false);
      router.replace('/login');
    } catch {
      // La session reste active si sa suppression échoue.
    }
  }

  if (session === null) {
    return (
      <View style={styles.chargement}>
        <ActivityIndicator size="large" color="#123B63" />
        <Text style={styles.texteChargement}>
          Vérification de la session...
        </Text>
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#123B63',
        },
        headerTintColor: '#FFFFFF',
        headerRight: () => (
          <Pressable
            onPress={seDeconnecter}
            style={styles.bouton}
          >
            <Text style={styles.texteBouton}>
              Déconnexion
            </Text>
          </Pressable>
        ),
        tabBarActiveTintColor: '#123B63',
        tabBarInactiveTintColor: '#777777',
        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarLabel: 'Accueil',
        }}
      />

      <Tabs.Screen
        name="equipements"
        options={{
          title: 'Équipements',
          tabBarLabel: 'Équipements',
        }}
      />

      <Tabs.Screen
        name="planning"
        options={{
          title: 'Planning',
          tabBarLabel: 'Planning',
        }}
      />

      <Tabs.Screen
        name="interventions"
        options={{
          title: 'Interventions',
          tabBarLabel: 'Interventions',
        }}
      />

      <Tabs.Screen
        name="diagnostic"
        options={{
          title: 'Diagnostic',
          tabBarLabel: 'Diagnostic',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  chargement: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F5F9',
  },
  texteChargement: {
    marginTop: 12,
    color: '#123B63',
  },
  bouton: {
    marginRight: 15,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 7,
  },
  texteBouton: {
    color: '#123B63',
    fontWeight: 'bold',
    fontSize: 12,
  },
});
