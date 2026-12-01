
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const CLE_SESSION = 'technovision_session';

export default function LoginScreen() {
  const router = useRouter();

  const [identifiant, setIdentifiant] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [afficherMotDePasse, setAfficherMotDePasse] = useState(false);
  const [chargement, setChargement] = useState(false);

  async function enregistrerSession(token: string) {
    if (Platform.OS === 'web') {
      localStorage.setItem(CLE_SESSION, token);
    } else {
      await SecureStore.setItemAsync(CLE_SESSION, token);
    }
  }

  function afficherMessage(titre: string, message: string) {
    if (Platform.OS === 'web') {
      window.alert(`${titre}\n\n${message}`);
    } else {
      Alert.alert(titre, message);
    }
  }

  async function seConnecter() {
    if (!identifiant.trim() || !motDePasse.trim()) {
      afficherMessage(
        'Champs obligatoires',
        'Veuillez remplir votre identifiant et votre mot de passe.'
      );
      return;
    }

    setChargement(true);

    try {
      // Authentification de démonstration
      if (
        identifiant.trim() === 'admin' &&
        motDePasse === '123456'
      ) {
        const token = `session-${Date.now()}`;

        await enregistrerSession(token);

        router.replace('/(tabs)');
      } else {
        afficherMessage(
          'Accès refusé',
          'Identifiant ou mot de passe incorrect.'
        );
      }
    } catch {
      afficherMessage(
        'Erreur',
        "Impossible d'enregistrer la session."
      );
    } finally {
      setChargement(false);
    }
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.entete}>
          <View style={styles.logo}>
            <Text style={styles.logoTexte}>TVS</Text>
          </View>

          <Text style={styles.nomEntreprise}>
            TechnoVision Solutions
          </Text>

          <Text style={styles.description}>
            GESTION ET SUPERVISION INFORMATIQUE
          </Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.titre}>
            Bienvenue
          </Text>

          <Text style={styles.sousTitre}>
            Connectez-vous pour accéder à votre espace de travail.
          </Text>

          <Text style={styles.label}>
            Identifiant
          </Text>

          <View style={styles.conteneurInput}>
            <Text style={styles.icone}>◉</Text>

            <TextInput
              style={styles.input}
              placeholder="Votre identifiant"
              placeholderTextColor="#94A3B8"
              value={identifiant}
              onChangeText={setIdentifiant}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <Text style={styles.label}>
            Mot de passe
          </Text>

          <View style={styles.conteneurInput}>
            <Text style={styles.icone}>●</Text>

            <TextInput
              style={styles.input}
              placeholder="Votre mot de passe"
              placeholderTextColor="#94A3B8"
              value={motDePasse}
              onChangeText={setMotDePasse}
              secureTextEntry={!afficherMotDePasse}
              autoCapitalize="none"
            />

            <TouchableOpacity
              onPress={() =>
                setAfficherMotDePasse(!afficherMotDePasse)
              }
            >
              <Text style={styles.voirMotDePasse}>
                {afficherMotDePasse ? 'Masquer' : 'Voir'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.bouton,
              chargement && styles.boutonDesactive,
            ]}
            onPress={seConnecter}
            disabled={chargement}
            activeOpacity={0.85}
          >
            {chargement ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.texteBouton}>
                SE CONNECTER  →
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.securite}>
            <Text style={styles.iconeSecurite}>◆</Text>
            <Text style={styles.texteSecurite}>
              Accès réservé au personnel autorisé
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>
          TECHNOVISION SOLUTIONS
        </Text>

        <Text style={styles.version}>
          Application de gestion informatique • Version 1.0
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },

  contenu: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 35,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },

  entete: {
    alignItems: 'center',
    marginBottom: 30,
  },

  logo: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: '#12345A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 17,
    elevation: 7,
  },

  logoTexte: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 1,
  },

  nomEntreprise: {
    color: '#12345A',
    fontSize: 25,
    fontWeight: '800',
    textAlign: 'center',
  },

  description: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: 9,
    textAlign: 'center',
  },

  carte: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 25,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 5,
  },

  titre: {
    color: '#12345A',
    fontSize: 27,
    fontWeight: '800',
  },

  sousTitre: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 28,
  },

  label: {
    color: '#243B53',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 9,
  },

  conteneurInput: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: '#DCE4EE',
    borderRadius: 11,
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    marginBottom: 21,
  },

  icone: {
    color: '#64748B',
    fontSize: 17,
    marginRight: 11,
  },

  input: {
    flex: 1,
    color: '#172B4D',
    fontSize: 14,
    paddingVertical: 13,
    outlineStyle: 'none',
  },

  voirMotDePasse: {
    color: '#1677B8',
    fontSize: 12,
    fontWeight: '700',
    paddingLeft: 8,
  },

  bouton: {
    backgroundColor: '#12345A',
    minHeight: 54,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 7,
    elevation: 3,
  },

  boutonDesactive: {
    opacity: 0.7,
  },

  texteBouton: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },

  securite: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },

  iconeSecurite: {
    color: '#16865B',
    fontSize: 12,
    marginRight: 8,
  },

  texteSecurite: {
    color: '#64748B',
    fontSize: 11,
  },

  footer: {
    color: '#12345A',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 30,
  },

  version: {
    color: '#94A3B8',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 7,
  },
});
