
import * as Network from 'expo-network';
import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const API_URL = 'https://api.ipify.org?format=json';

export default function DiagnosticScreen() {
  const [chargement, setChargement] = useState(false);
  const [resultat, setResultat] = useState<any>(null);
  const [erreur, setErreur] = useState('');
  const [reseau, setReseau] = useState<any>(null);
  const [diagnosticEffectue, setDiagnosticEffectue] = useState(false);

  async function testerAPI() {
    setChargement(true);
    setResultat(null);
    setErreur('');
    setDiagnosticEffectue(false);

    try {
      const etatReseau = await Network.getNetworkStateAsync();
      setReseau(etatReseau);

      if (
        !etatReseau.isConnected ||
        etatReseau.isInternetReachable === false
      ) {
        setErreur('Aucune connexion Internet disponible. Vérifiez votre Wi-Fi ou vos données mobiles.');
        return;
      }

      const reponse = await fetch(API_URL);

      if (!reponse.ok) {
        throw new Error(`Erreur HTTP : ${reponse.status}`);
      }

      const donnees = await reponse.json();

      setResultat(donnees);
      setDiagnosticEffectue(true);
    } catch (e) {
      setErreur(
        e instanceof Error
          ? e.message
          : 'Impossible de contacter le serveur API.'
      );
    } finally {
      setChargement(false);
    }
  }

  function nomReseau(type: string | undefined) {
    if (!type) return 'Inconnu';

    const types: Record<string, string> = {
      WIFI: 'Wi-Fi',
      CELLULAR: 'Réseau mobile',
      ETHERNET: 'Ethernet',
      BLUETOOTH: 'Bluetooth',
      VPN: 'VPN',
      NONE: 'Aucun réseau',
      OTHER: 'Autre réseau',
      UNKNOWN: 'Inconnu',
    };

    return types[type] || type;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contenu}
    >
      <Text style={styles.surtitre}>TECHNOVISION SOLUTIONS</Text>

      <Text style={styles.titre}>Diagnostic réseau</Text>

      <Text style={styles.description}>
        Vérifiez la connexion Internet et testez la communication
        avec un serveur distant à travers une API REST / JSON.
      </Text>

      <View style={styles.carteReseau}>
        <View style={styles.enteteCarte}>
          <View style={styles.iconeReseau}>
            <Text style={styles.iconeTexte}>⌁</Text>
          </View>

          <View style={styles.infosReseau}>
            <Text style={styles.titreCarte}>État du réseau</Text>
            <Text style={styles.sousTitreCarte}>
              Informations de connexion
            </Text>
          </View>

          <View
            style={[
              styles.badge,
              reseau?.isConnected
                ? styles.badgeVert
                : styles.badgeGris,
            ]}
          >
            <Text
              style={[
                styles.badgeTexte,
                reseau?.isConnected
                  ? styles.texteVert
                  : styles.texteGris,
              ]}
            >
              {reseau?.isConnected ? 'Connecté' : 'Non vérifié'}
            </Text>
          </View>
        </View>

        <View style={styles.ligneInfo}>
          <Text style={styles.labelInfo}>Type de connexion</Text>
          <Text style={styles.valeurInfo}>
            {reseau
              ? nomReseau(reseau.type)
              : 'En attente du diagnostic'}
          </Text>
        </View>

        <View style={styles.separateur} />

        <View style={styles.ligneInfo}>
          <Text style={styles.labelInfo}>Accès Internet</Text>
          <Text style={styles.valeurInfo}>
            {reseau?.isInternetReachable === true
              ? 'Disponible'
              : reseau?.isInternetReachable === false
                ? 'Indisponible'
                : 'Non vérifié'}
          </Text>
        </View>
      </View>

      <View style={styles.carteAPI}>
        <View style={styles.enteteAPI}>
          <View style={styles.iconeAPI}>
            <Text style={styles.iconeTexteAPI}>{'{ }'}</Text>
          </View>

          <View style={styles.infosAPI}>
            <Text style={styles.titreCarte}>Test du serveur API</Text>
            <Text style={styles.sousTitreCarte}>
              Communication REST / JSON
            </Text>
          </View>
        </View>

        <Text style={styles.labelAPI}>Adresse du serveur</Text>

        <View style={styles.urlConteneur}>
          <Text style={styles.url}>{API_URL}</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.bouton,
            chargement && styles.boutonDesactive,
          ]}
          onPress={testerAPI}
          disabled={chargement}
        >
          {chargement ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.texteBouton}>
              LANCER LE DIAGNOSTIC
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {chargement && (
        <View style={styles.chargementCard}>
          <ActivityIndicator size="large" color="#2878C8" />
          <Text style={styles.chargement}>
            Communication avec le serveur...
          </Text>
        </View>
      )}

      {diagnosticEffectue && resultat && (
        <View style={styles.resultat}>
          <View style={styles.enteteResultat}>
            <Text style={styles.succes}>✓ Diagnostic réussi</Text>
            <Text style={styles.statutSucces}>API disponible</Text>
          </View>

          <Text style={styles.descriptionResultat}>
            Le serveur a répondu correctement à la requête.
          </Text>

          <Text style={styles.labelJSON}>Réponse JSON du serveur</Text>

          <View style={styles.jsonConteneur}>
            <Text style={styles.json}>
              {JSON.stringify(resultat, null, 2)}
            </Text>
          </View>
        </View>
      )}

      {erreur !== '' && (
        <View style={styles.erreur}>
          <Text style={styles.texteErreur}>✕ Échec du diagnostic</Text>
          <Text style={styles.messageErreur}>{erreur}</Text>
          <Text style={styles.conseilErreur}>
            Vérifiez votre connexion Internet puis réessayez.
          </Text>
        </View>
      )}

      <View style={styles.note}>
        <Text style={styles.noteTitre}>À propos du diagnostic</Text>
        <Text style={styles.noteTexte}>
          Cette fonctionnalité utilise expo-network pour vérifier
          l'état du réseau et fetch pour envoyer une requête HTTP
          vers un serveur externe.
        </Text>
      </View>

      <Text style={styles.piedPage}>
        TECHNOVISION SOLUTIONS • SUPERVISION INFORMATIQUE
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FA',
  },
  contenu: {
    padding: 18,
    paddingBottom: 35,
  },
  surtitre: {
    color: '#2878C8',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 7,
  },
  titre: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#102D4F',
    marginBottom: 8,
  },
  description: {
    color: '#66768A',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 22,
  },
  carteReseau: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 17,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5EAF0',
    elevation: 2,
  },
  enteteCarte: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  iconeReseau: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#E8F2FC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconeTexte: {
    fontSize: 27,
    color: '#2878C8',
    fontWeight: 'bold',
  },
  infosReseau: {
    flex: 1,
  },
  titreCarte: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#102D4F',
  },
  sousTitreCarte: {
    fontSize: 12,
    color: '#7A8796',
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeVert: {
    backgroundColor: '#E5F5EC',
  },
  badgeGris: {
    backgroundColor: '#EEF1F4',
  },
  badgeTexte: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  texteVert: {
    color: '#16803C',
  },
  texteGris: {
    color: '#687586',
  },
  ligneInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
  },
  labelInfo: {
    color: '#718096',
    fontSize: 13,
  },
  valeurInfo: {
    color: '#102D4F',
    fontSize: 13,
    fontWeight: 'bold',
  },
  separateur: {
    height: 1,
    backgroundColor: '#EDF0F4',
  },
  carteAPI: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5EAF0',
    elevation: 2,
  },
  enteteAPI: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconeAPI: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#E8F2FC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconeTexteAPI: {
    color: '#2878C8',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infosAPI: {
    flex: 1,
  },
  labelAPI: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#102D4F',
    marginBottom: 9,
  },
  urlConteneur: {
    backgroundColor: '#F3F6FA',
    borderRadius: 9,
    padding: 12,
    marginBottom: 18,
  },
  url: {
    color: '#52647A',
    fontSize: 12,
  },
  bouton: {
    backgroundColor: '#102D4F',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  boutonDesactive: {
    opacity: 0.7,
  },
  texteBouton: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  chargementCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 22,
    alignItems: 'center',
    marginTop: 16,
  },
  chargement: {
    marginTop: 12,
    color: '#2878C8',
    fontWeight: '600',
  },
  resultat: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#D6EBDD',
  },
  enteteResultat: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  succes: {
    color: '#16803C',
    fontSize: 17,
    fontWeight: 'bold',
  },
  statutSucces: {
    color: '#16803C',
    backgroundColor: '#E5F5EC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 'bold',
  },
  descriptionResultat: {
    color: '#66768A',
    fontSize: 13,
    marginTop: 10,
    marginBottom: 18,
  },
  labelJSON: {
    color: '#102D4F',
    fontWeight: 'bold',
    marginBottom: 9,
  },
  jsonConteneur: {
    backgroundColor: '#102D4F',
    padding: 15,
    borderRadius: 10,
  },
  json: {
    color: '#B9E6CB',
    fontSize: 14,
    lineHeight: 23,
  },
  erreur: {
    backgroundColor: '#FFF0F0',
    borderRadius: 14,
    padding: 17,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#F5D0D0',
  },
  texteErreur: {
    color: '#B42318',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 9,
  },
  messageErreur: {
    color: '#8A1C13',
    fontSize: 14,
    lineHeight: 21,
  },
  conseilErreur: {
    color: '#A34B43',
    fontSize: 12,
    marginTop: 10,
  },
  note: {
    backgroundColor: '#E8F2FC',
    borderRadius: 12,
    padding: 15,
    marginTop: 20,
  },
  noteTitre: {
    color: '#102D4F',
    fontWeight: 'bold',
    marginBottom: 7,
  },
  noteTexte: {
    color: '#52647A',
    fontSize: 12,
    lineHeight: 19,
  },
  piedPage: {
    color: '#9AA6B2',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 25,
    letterSpacing: 0.7,
  },
});
