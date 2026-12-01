
import { Redirect } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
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

import {
  ajouterTechnicien,
  modifierTechnicien,
  obtenirTechniciens,
  supprimerTechnicien,
  type Technicien,
} from '../database/database';

const CLE_SESSION = 'technovision_session';

export default function TechniciensScreen() {
  const [session, setSession] = useState<boolean | null>(null);
  const [techniciens, setTechniciens] = useState<Technicien[]>([]);
  const [nom, setNom] = useState('');
  const [specialite, setSpecialite] = useState('');
  const [idModification, setIdModification] = useState<number | null>(null);
  const [chargement, setChargement] = useState(false);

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

  async function chargerTechniciens() {
    try {
      setChargement(true);
      const donnees = await obtenirTechniciens();
      setTechniciens(donnees);
    } catch {
      Alert.alert('Erreur', 'Impossible de charger les techniciens.');
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    if (session === true) {
      chargerTechniciens();
    }
  }, [session]);

  async function enregistrerTechnicien() {
    if (!nom.trim() || !specialite.trim()) {
      Alert.alert('Attention', 'Veuillez remplir tous les champs.');
      return;
    }

    try {
      if (idModification !== null) {
        await modifierTechnicien(
          idModification,
          nom.trim(),
          specialite.trim()
        );
        Alert.alert('Succès', 'Technicien modifié avec succès.');
      } else {
        await ajouterTechnicien(nom.trim(), specialite.trim());
        Alert.alert('Succès', 'Technicien ajouté avec succès.');
      }

      setNom('');
      setSpecialite('');
      setIdModification(null);
      await chargerTechniciens();
    } catch {
      Alert.alert('Erreur', "Impossible d'enregistrer le technicien.");
    }
  }

  function preparerModification(technicien: Technicien) {
    setIdModification(technicien.id);
    setNom(technicien.nom);
    setSpecialite(technicien.specialite);
  }

  function annulerModification() {
    setNom('');
    setSpecialite('');
    setIdModification(null);
  }

  function confirmerSuppression(id: number) {
    const supprimer = async () => {
      try {
        await supprimerTechnicien(id);
        await chargerTechniciens();
        Alert.alert('Succès', 'Technicien supprimé avec succès.');
      } catch {
        Alert.alert('Erreur', 'Impossible de supprimer ce technicien.');
      }
    };

    if (Platform.OS === 'web') {
      const confirmation = window.confirm(
        'Voulez-vous vraiment supprimer ce technicien ?'
      );

      if (confirmation) {
        supprimer();
      }
    } else {
      Alert.alert(
        'Confirmation',
        'Voulez-vous vraiment supprimer ce technicien ?',
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Supprimer',
            style: 'destructive',
            onPress: supprimer,
          },
        ]
      );
    }
  }

  if (session === null) {
    return (
      <View style={styles.chargement}>
        <ActivityIndicator size="large" color="#12345A" />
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
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.entete}>
        <Text style={styles.surtitre}>TECHNOVISION SOLUTIONS</Text>
        <Text style={styles.titre}>Gestion des techniciens</Text>
        <Text style={styles.description}>
          Gérez votre équipe technique et suivez les spécialistes de votre
          parc informatique.
        </Text>
      </View>

      <View style={styles.resume}>
        <View style={styles.iconeResume}>
          <Text style={styles.emojiResume}>👨‍🔧</Text>
        </View>

        <View style={styles.contenuResume}>
          <Text style={styles.labelResume}>ÉQUIPE TECHNIQUE</Text>
          <Text style={styles.nombreResume}>
            {techniciens.length} technicien(s)
          </Text>
          <Text style={styles.detailResume}>
            Personnel enregistré dans le système
          </Text>
        </View>
      </View>

      <View style={styles.carteFormulaire}>
        <View style={styles.enteteCarte}>
          <View style={styles.pointBleu} />
          <Text style={styles.titreCarte}>
            {idModification !== null
              ? 'Modifier un technicien'
              : 'Nouveau technicien'}
          </Text>
        </View>

        <Text style={styles.descriptionFormulaire}>
          Renseignez les informations du membre de votre équipe.
        </Text>

        <Text style={styles.label}>Nom complet</Text>
        <TextInput
          style={styles.input}
          placeholder="Exemple : Georges Mulongoy"
          placeholderTextColor="#9AA6B5"
          value={nom}
          onChangeText={setNom}
        />

        <Text style={styles.label}>Spécialité</Text>
        <TextInput
          style={styles.input}
          placeholder="Exemple : Maintenance réseau"
          placeholderTextColor="#9AA6B5"
          value={specialite}
          onChangeText={setSpecialite}
        />

        <TouchableOpacity
          style={styles.boutonPrincipal}
          onPress={enregistrerTechnicien}
          activeOpacity={0.85}
        >
          <Text style={styles.texteBoutonPrincipal}>
            {idModification !== null
              ? 'ENREGISTRER LES MODIFICATIONS'
              : '+  AJOUTER LE TECHNICIEN'}
          </Text>
        </TouchableOpacity>

        {idModification !== null && (
          <TouchableOpacity
            style={styles.boutonAnnuler}
            onPress={annulerModification}
            activeOpacity={0.85}
          >
            <Text style={styles.texteAnnuler}>ANNULER LA MODIFICATION</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.enteteListe}>
        <View>
          <Text style={styles.titreListe}>Notre équipe</Text>
          <Text style={styles.sousTitreListe}>
            Liste du personnel technique
          </Text>
        </View>

        <View style={styles.badgeNombre}>
          <Text style={styles.texteBadge}>{techniciens.length}</Text>
        </View>
      </View>

      {chargement ? (
        <ActivityIndicator
          size="large"
          color="#2878C8"
          style={styles.indicateur}
        />
      ) : techniciens.length === 0 ? (
        <View style={styles.carteVide}>
          <Text style={styles.emojiVide}>👥</Text>
          <Text style={styles.titreVide}>Aucun technicien</Text>
          <Text style={styles.texteVide}>
            Ajoutez votre premier technicien pour commencer à constituer
            votre équipe.
          </Text>
        </View>
      ) : (
        techniciens.map((technicien) => (
          <View key={technicien.id} style={styles.carteTechnicien}>
            <View style={styles.ligneTechnicien}>
              <View style={styles.avatar}>
                <Text style={styles.texteAvatar}>
                  {technicien.nom.trim().charAt(0).toUpperCase()}
                </Text>
              </View>

              <View style={styles.informations}>
                <Text style={styles.nomTechnicien}>
                  {technicien.nom}
                </Text>
                <Text style={styles.specialite}>
                  {technicien.specialite}
                </Text>
                <Text style={styles.statut}>● Technicien enregistré</Text>
              </View>
            </View>

            <View style={styles.separateur} />

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.boutonModifier}
                onPress={() => preparerModification(technicien)}
                activeOpacity={0.8}
              >
                <Text style={styles.texteModifier}>✎  Modifier</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.boutonSupprimer}
                onPress={() => confirmerSuppression(technicien.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.texteSupprimer}>Supprimer</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      <Text style={styles.piedPage}>
        TECHNOVISION SOLUTIONS • Gestion du personnel
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#F3F6FA',
  },
  container: {
    padding: 18,
    paddingBottom: 35,
  },
  chargement: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F6FA',
  },
  texteChargement: {
    marginTop: 12,
    color: '#12345A',
    fontWeight: '600',
  },
  entete: {
    marginBottom: 20,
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
    fontSize: 13,
    lineHeight: 20,
    color: '#687789',
  },
  resume: {
    backgroundColor: '#102D4F',
    borderRadius: 16,
    padding: 19,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
    elevation: 4,
  },
  iconeResume: {
    width: 54,
    height: 54,
    borderRadius: 15,
    backgroundColor: '#244A70',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  emojiResume: {
    fontSize: 27,
  },
  contenuResume: {
    flex: 1,
  },
  labelResume: {
    color: '#B8D1EA',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  nombreResume: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 3,
  },
  detailResume: {
    color: '#D0DCE9',
    fontSize: 11,
    marginTop: 3,
  },
  carteFormulaire: {
    backgroundColor: '#FFFFFF',
    padding: 19,
    borderRadius: 16,
    marginBottom: 27,
    borderWidth: 1,
    borderColor: '#E8EDF3',
    elevation: 2,
  },
  enteteCarte: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  pointBleu: {
    width: 7,
    height: 23,
    backgroundColor: '#2878C8',
    borderRadius: 5,
    marginRight: 10,
  },
  titreCarte: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#102D4F',
  },
  descriptionFormulaire: {
    color: '#7A8796',
    fontSize: 12,
    marginBottom: 19,
    lineHeight: 18,
  },
  label: {
    color: '#263F5B',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DCE4ED',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    color: '#24364B',
    backgroundColor: '#FAFCFE',
    marginBottom: 17,
  },
  boutonPrincipal: {
    backgroundColor: '#12345A',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 3,
  },
  texteBoutonPrincipal: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 0.4,
  },
  boutonAnnuler: {
    backgroundColor: '#EEF1F5',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  texteAnnuler: {
    color: '#526274',
    fontWeight: 'bold',
    fontSize: 12,
  },
  enteteListe: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  titreListe: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#102D4F',
  },
  sousTitreListe: {
    color: '#8491A0',
    fontSize: 12,
    marginTop: 4,
  },
  badgeNombre: {
    backgroundColor: '#E2EDF9',
    minWidth: 35,
    height: 35,
    paddingHorizontal: 9,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texteBadge: {
    color: '#2469A8',
    fontSize: 15,
    fontWeight: 'bold',
  },
  indicateur: {
    marginTop: 25,
  },
  carteVide: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8EDF3',
  },
  emojiVide: {
    fontSize: 35,
    marginBottom: 10,
  },
  titreVide: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#102D4F',
    marginBottom: 7,
  },
  texteVide: {
    textAlign: 'center',
    color: '#7A8796',
    fontSize: 12,
    lineHeight: 19,
  },
  carteTechnicien: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 16,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#E8EDF3',
    elevation: 2,
  },
  ligneTechnicien: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: '#E4EFFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },
  texteAvatar: {
    color: '#2469A8',
    fontSize: 21,
    fontWeight: 'bold',
  },
  informations: {
    flex: 1,
  },
  nomTechnicien: {
    color: '#102D4F',
    fontSize: 16,
    fontWeight: 'bold',
  },
  specialite: {
    color: '#657487',
    fontSize: 12,
    marginTop: 5,
  },
  statut: {
    color: '#25845A',
    fontSize: 10,
    marginTop: 6,
    fontWeight: '600',
  },
  separateur: {
    height: 1,
    backgroundColor: '#EDF1F5',
    marginVertical: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  boutonModifier: {
    flex: 1,
    backgroundColor: '#E8F1FB',
    padding: 11,
    borderRadius: 9,
    alignItems: 'center',
  },
  texteModifier: {
    color: '#2469A8',
    fontWeight: 'bold',
    fontSize: 12,
  },
  boutonSupprimer: {
    flex: 1,
    backgroundColor: '#FCEDEC',
    padding: 11,
    borderRadius: 9,
    alignItems: 'center',
  },
  texteSupprimer: {
    color: '#C0392B',
    fontWeight: 'bold',
    fontSize: 12,
  },
  piedPage: {
    textAlign: 'center',
    color: '#A0AAB6',
    fontSize: 10,
    marginTop: 20,
  },
});
