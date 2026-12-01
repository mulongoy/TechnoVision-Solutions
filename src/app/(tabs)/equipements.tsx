
import { useEffect, useState } from 'react';
import {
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
  ajouterEquipement,
  initialiserBaseDeDonnees,
  modifierEquipement,
  obtenirEquipements,
  supprimerEquipement,
  type Equipement,
} from '../../database/database';

export default function EquipementsScreen() {
  const [nom, setNom] = useState('');
  const [type, setType] = useState('');
  const [adresseIP, setAdresseIP] = useState('');
  const [localisation, setLocalisation] = useState('');
  const [equipements, setEquipements] = useState<Equipement[]>([]);
  const [chargement, setChargement] = useState(true);
  const [idModification, setIdModification] = useState<number | null>(null);

  async function chargerEquipements() {
    try {
      await initialiserBaseDeDonnees();
      const donnees = await obtenirEquipements();
      setEquipements(donnees);
    } catch (error) {
      console.error('Erreur de chargement :', error);
      Alert.alert('Erreur', 'Impossible de charger les équipements.');
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    chargerEquipements();
  }, []);

  function viderFormulaire() {
    setNom('');
    setType('');
    setAdresseIP('');
    setLocalisation('');
    setIdModification(null);
  }

  async function enregistrerEquipement() {
    if (
      !nom.trim() ||
      !type.trim() ||
      !adresseIP.trim() ||
      !localisation.trim()
    ) {
      Alert.alert('Attention', 'Veuillez remplir tous les champs.');
      return;
    }

    try {
      if (idModification !== null) {
        await modifierEquipement(
          idModification,
          nom.trim(),
          type.trim(),
          adresseIP.trim(),
          localisation.trim()
        );

        Alert.alert('Succès', 'Équipement modifié avec succès.');
      } else {
        await ajouterEquipement(
          nom.trim(),
          type.trim(),
          adresseIP.trim(),
          localisation.trim()
        );

        Alert.alert('Succès', 'Équipement enregistré avec succès.');
      }

      viderFormulaire();
      await chargerEquipements();
    } catch (error) {
      console.error('Erreur d’enregistrement :', error);
      Alert.alert('Erreur', 'Impossible d’enregistrer les informations.');
    }
  }

  function commencerModification(item: Equipement) {
    setIdModification(item.id);
    setNom(item.nom);
    setType(item.type);
    setAdresseIP(item.adresse_ip || '');
    setLocalisation(item.localisation);

    Alert.alert(
      'Modification',
      'Modifiez les informations dans le formulaire, puis enregistrez.'
    );
  }

  async function executerSuppression(id: number) {
    try {
      await supprimerEquipement(id);

      if (idModification === id) {
        viderFormulaire();
      }

      await chargerEquipements();
      Alert.alert('Succès', 'Équipement supprimé.');
    } catch (error) {
      console.error('Erreur de suppression :', error);
      Alert.alert('Erreur', 'Impossible de supprimer cet équipement.');
    }
  }

  function confirmerSuppression(id: number) {
    if (Platform.OS === 'web') {
      const confirmation = window.confirm(
        'Voulez-vous vraiment supprimer cet équipement ?'
      );

      if (confirmation) {
        void executerSuppression(id);
      }

      return;
    }

    Alert.alert(
      'Confirmation de suppression',
      'Voulez-vous vraiment supprimer cet équipement ?',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui',
          style: 'destructive',
          onPress: () => {
            void executerSuppression(id);
          },
        },
      ]
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>TECHNOVISION SOLUTIONS</Text>
        <Text style={styles.title}>Équipements</Text>
        <Text style={styles.description}>
          Gérez et suivez le matériel informatique de votre entreprise.
        </Text>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryIcon}>
          <Text style={styles.summaryEmoji}>💻</Text>
        </View>
        <View style={styles.summaryInfo}>
          <Text style={styles.summaryLabel}>Parc informatique</Text>
          <Text style={styles.summaryNumber}>
            {chargement ? '...' : equipements.length}
          </Text>
          <Text style={styles.summaryDescription}>
            Équipement(s) enregistré(s)
          </Text>
        </View>
      </View>

      <View style={styles.form}>
        <View style={styles.formHeader}>
          <View>
            <Text style={styles.formTitle}>
              {idModification !== null
                ? 'Modifier un équipement'
                : 'Nouvel équipement'}
            </Text>
            <Text style={styles.formSubtitle}>
              Renseignez les informations du matériel.
            </Text>
          </View>
          <Text style={styles.formIcon}>
            {idModification !== null ? '✏️' : '➕'}
          </Text>
        </View>

        <Text style={styles.label}>Nom de l'équipement</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex : Ordinateur HP"
          placeholderTextColor="#9AA6B2"
          value={nom}
          onChangeText={setNom}
        />

        <Text style={styles.label}>Type d'équipement</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex : Ordinateur, routeur, switch"
          placeholderTextColor="#9AA6B2"
          value={type}
          onChangeText={setType}
        />

        <Text style={styles.label}>Adresse IP</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex : 192.168.1.10"
          placeholderTextColor="#9AA6B2"
          value={adresseIP}
          onChangeText={setAdresseIP}
          keyboardType="decimal-pad"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Localisation</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex : Bureau informatique"
          placeholderTextColor="#9AA6B2"
          value={localisation}
          onChangeText={setLocalisation}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={enregistrerEquipement}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>
            {idModification !== null
              ? 'Enregistrer les modifications'
              : '+ Enregistrer l’équipement'}
          </Text>
        </TouchableOpacity>

        {idModification !== null && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={viderFormulaire}
          >
            <Text style={styles.cancelButtonText}>
              Annuler la modification
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.listHeader}>
        <View>
          <Text style={styles.listTitle}>Liste des équipements</Text>
          <Text style={styles.listSubtitle}>
            Matériels enregistrés dans le système
          </Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{equipements.length}</Text>
        </View>
      </View>

      {chargement ? (
        <Text style={styles.empty}>Chargement des équipements...</Text>
      ) : equipements.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>Aucun équipement</Text>
          <Text style={styles.empty}>
            Ajoutez votre premier matériel informatique avec le formulaire
            ci-dessus.
          </Text>
        </View>
      ) : (
        equipements.map((item) => (
          <View key={item.id} style={styles.equipementCard}>
            <View style={styles.equipementHeader}>
              <View style={styles.equipementIcon}>
                <Text style={styles.equipementEmoji}>🖥️</Text>
              </View>
              <View style={styles.equipementHeading}>
                <Text style={styles.equipementName}>{item.nom}</Text>
                <Text style={styles.equipementType}>{item.type}</Text>
              </View>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>Enregistré</Text>
              </View>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Adresse IP</Text>
              <Text style={styles.infoValue}>
                {item.adresse_ip || 'Non renseignée'}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Localisation</Text>
              <Text style={styles.infoValue}>{item.localisation}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Date d'installation</Text>
              <Text style={styles.infoValue}>
                {item.date_installation || 'Non renseignée'}
              </Text>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => commencerModification(item)}
                activeOpacity={0.85}
              >
                <Text style={styles.editButtonText}>✏️ Modifier</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => confirmerSuppression(item.id)}
                activeOpacity={0.85}
              >
                <Text style={styles.deleteButtonText}>🗑 Supprimer</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          TechnoVision Solutions · Gestion du parc informatique
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FA',
  },
  content: {
    padding: 18,
    paddingBottom: 35,
  },
  header: {
    marginTop: 12,
    marginBottom: 20,
  },
  eyebrow: {
    color: '#2878C8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 7,
  },
  title: {
    fontSize: 27,
    fontWeight: '800',
    color: '#102D4F',
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: '#718096',
    marginTop: 7,
  },
  summaryCard: {
    backgroundColor: '#102D4F',
    borderRadius: 18,
    padding: 19,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  summaryIcon: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  summaryEmoji: {
    fontSize: 28,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryLabel: {
    color: '#D8E5F3',
    fontSize: 13,
  },
  summaryNumber: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    marginTop: 2,
  },
  summaryDescription: {
    color: '#D8E5F3',
    fontSize: 12,
  },
  form: {
    backgroundColor: '#FFFFFF',
    padding: 19,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E8EDF3',
    marginBottom: 25,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  formTitle: {
    color: '#102D4F',
    fontSize: 19,
    fontWeight: '800',
  },
  formSubtitle: {
    color: '#8793A1',
    fontSize: 12,
    marginTop: 5,
  },
  formIcon: {
    fontSize: 25,
  },
  label: {
    color: '#34465A',
    fontWeight: '700',
    fontSize: 13,
    marginBottom: 7,
    marginTop: 13,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E0E7EF',
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 13,
    fontSize: 14,
    color: '#24364B',
  },
  button: {
    backgroundColor: '#123B63',
    padding: 15,
    borderRadius: 11,
    marginTop: 22,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  cancelButton: {
    backgroundColor: '#EEF2F6',
    padding: 13,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#526274',
    fontWeight: '700',
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  listTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#102D4F',
  },
  listSubtitle: {
    color: '#8793A1',
    fontSize: 12,
    marginTop: 4,
  },
  countBadge: {
    minWidth: 36,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#E3EFFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    color: '#2878C8',
    fontSize: 15,
    fontWeight: '800',
  },
  empty: {
    textAlign: 'center',
    color: '#8793A1',
    padding: 18,
    lineHeight: 21,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8EDF3',
  },
  emptyIcon: {
    fontSize: 35,
    marginBottom: 10,
  },
  emptyTitle: {
    color: '#102D4F',
    fontSize: 16,
    fontWeight: '800',
  },
  equipementCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#E8EDF3',
  },
  equipementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  equipementIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: '#EAF2FB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  equipementEmoji: {
    fontSize: 23,
  },
  equipementHeading: {
    flex: 1,
  },
  equipementName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#102D4F',
  },
  equipementType: {
    fontSize: 12,
    color: '#8793A1',
    marginTop: 4,
  },
  statusBadge: {
    backgroundColor: '#EAF5EF',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    color: '#278653',
    fontSize: 10,
    fontWeight: '800',
  },
  infoDivider: {
    height: 1,
    backgroundColor: '#EDF1F5',
    marginVertical: 14,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 12,
  },
  infoLabel: {
    color: '#8793A1',
    fontSize: 12,
    flex: 1,
  },
  infoValue: {
    color: '#34465A',
    fontSize: 12,
    fontWeight: '600',
    flex: 1.2,
    textAlign: 'right',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#EAF2FB',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#2878C8',
    fontWeight: '800',
    fontSize: 12,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FCEEEE',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#C0392B',
    fontWeight: '800',
    fontSize: 12,
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    color: '#A0AAB5',
    fontSize: 10,
    textAlign: 'center',
  },
});
