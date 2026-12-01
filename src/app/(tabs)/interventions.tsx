
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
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
  ajouterIntervention,
  modifierIntervention,
  obtenirEquipements,
  obtenirInterventions,
  obtenirTechniciens,
  supprimerIntervention,
  type Equipement,
  type Intervention,
  type Technicien,
} from '../../database/database';

export default function InterventionsScreen() {
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [equipements, setEquipements] = useState<Equipement[]>([]);
  const [techniciens, setTechniciens] = useState<Technicien[]>([]);

  const [equipementId, setEquipementId] = useState<number | null>(null);
  const [technicienId, setTechnicienId] = useState<number | null>(null);

  const [date, setDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [description, setDescription] = useState('');
  const [idModification, setIdModification] = useState<number | null>(null);
  const [chargement, setChargement] = useState(true);

  const chargerDonnees = useCallback(async () => {
    try {
      setChargement(true);

      const [listeInterventions, listeEquipements, listeTechniciens] =
        await Promise.all([
          obtenirInterventions(),
          obtenirEquipements(),
          obtenirTechniciens(),
        ]);

      setInterventions(listeInterventions);
      setEquipements(listeEquipements);
      setTechniciens(listeTechniciens);
    } catch {
      Alert.alert('Erreur', 'Impossible de charger les données.');
    } finally {
      setChargement(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      chargerDonnees();
    }, [chargerDonnees])
  );

  const technicienSelectionne = techniciens.find(
    (technicien) => technicien.id === technicienId
  );

  async function enregistrerIntervention() {
    if (equipementId === null) {
      Alert.alert('Attention', 'Veuillez sélectionner un équipement.');
      return;
    }

    if (!technicienSelectionne) {
      Alert.alert('Attention', 'Veuillez sélectionner un technicien.');
      return;
    }

    if (!date.trim() || !description.trim()) {
      Alert.alert(
        'Attention',
        'Veuillez renseigner la date et la description.'
      );
      return;
    }

    try {
      if (idModification !== null) {
        await modifierIntervention(
          idModification,
          equipementId,
          date.trim(),
          description.trim(),
          technicienSelectionne.nom
        );

        Alert.alert('Succès', 'Intervention modifiée avec succès.');
      } else {
        await ajouterIntervention(
          equipementId,
          date.trim(),
          description.trim(),
          technicienSelectionne.nom
        );

        Alert.alert('Succès', 'Intervention enregistrée avec succès.');
      }

      annulerModification();
      await chargerDonnees();
    } catch {
      Alert.alert('Erreur', "Impossible d'enregistrer l'intervention.");
    }
  }

  function preparerModification(intervention: Intervention) {
    setIdModification(intervention.id);
    setEquipementId(intervention.equipement_id);

    const technicien = techniciens.find(
      (t) => t.nom === intervention.technicien
    );

    setTechnicienId(technicien?.id ?? null);
    setDate(intervention.date);
    setDescription(intervention.description);
  }

  function confirmerSuppression(id: number) {
    const supprimer = async () => {
      try {
        await supprimerIntervention(id);
        await chargerDonnees();
        Alert.alert('Succès', 'Intervention supprimée avec succès.');
      } catch {
        Alert.alert('Erreur', "Impossible de supprimer l'intervention.");
      }
    };

    if (Platform.OS === 'web') {
      if (
        window.confirm(
          'Voulez-vous vraiment supprimer cette intervention ?'
        )
      ) {
        supprimer();
      }
    } else {
      Alert.alert(
        'Confirmation',
        'Voulez-vous vraiment supprimer cette intervention ?',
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

  function annulerModification() {
    setIdModification(null);
    setEquipementId(null);
    setTechnicienId(null);
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
  }

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.entete}>
        <Text style={styles.surtitre}>TECHNOVISION SOLUTIONS</Text>
        <Text style={styles.titre}>Gestion des interventions</Text>
        <Text style={styles.description}>
          Organisez les opérations de maintenance et suivez le travail de
          votre équipe technique.
        </Text>
      </View>

      <View style={styles.resume}>
        <View style={styles.iconeResume}>
          <Text style={styles.emojiResume}>🛠️</Text>
        </View>
        <View style={styles.contenuResume}>
          <Text style={styles.labelResume}>SUIVI TECHNIQUE</Text>
          <Text style={styles.nombreResume}>
            {interventions.length} intervention(s)
          </Text>
          <Text style={styles.detailResume}>
            Opérations enregistrées dans le système
          </Text>
        </View>
      </View>

      <View style={styles.carteFormulaire}>
        <View style={styles.enteteCarte}>
          <View style={styles.pointBleu} />
          <Text style={styles.titreFormulaire}>
            {idModification !== null
              ? 'Modifier une intervention'
              : 'Nouvelle intervention'}
          </Text>
        </View>

        <Text style={styles.descriptionFormulaire}>
          Complétez les informations pour enregistrer une opération.
        </Text>

        <Text style={styles.label}>1. Sélectionner un équipement</Text>

        {equipements.length === 0 ? (
          <View style={styles.messageAide}>
            <Text style={styles.texteAide}>
              Aucun équipement enregistré. Ajoutez d'abord un équipement.
            </Text>
          </View>
        ) : (
          equipements.map((equipement) => {
            const selectionne = equipementId === equipement.id;

            return (
              <TouchableOpacity
                key={equipement.id}
                activeOpacity={0.8}
                style={[
                  styles.option,
                  selectionne && styles.optionActive,
                ]}
                onPress={() => setEquipementId(equipement.id)}
              >
                <View style={styles.optionLigne}>
                  <Text style={styles.emojiOption}>💻</Text>
                  <View style={styles.optionContenu}>
                    <Text
                      style={[
                        styles.texteOption,
                        selectionne && styles.texteOptionActive,
                      ]}
                    >
                      {equipement.nom}
                    </Text>
                    <Text
                      style={[
                        styles.sousTexteOption,
                        selectionne && styles.sousTexteOptionActive,
                      ]}
                    >
                      {equipement.type}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.coche,
                      selectionne && styles.cocheActive,
                    ]}
                  >
                    {selectionne ? '✓' : '○'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        <Text style={styles.label}>2. Attribuer un technicien</Text>

        {techniciens.length === 0 ? (
          <View style={styles.messageAide}>
            <Text style={styles.texteAide}>
              Aucun technicien enregistré. Ajoutez d'abord un technicien.
            </Text>
          </View>
        ) : (
          techniciens.map((technicien) => {
            const selectionne = technicienId === technicien.id;

            return (
              <TouchableOpacity
                key={technicien.id}
                activeOpacity={0.8}
                style={[
                  styles.option,
                  selectionne && styles.optionActive,
                ]}
                onPress={() => setTechnicienId(technicien.id)}
              >
                <View style={styles.optionLigne}>
                  <View
                    style={[
                      styles.avatarTechnicien,
                      selectionne && styles.avatarTechnicienActif,
                    ]}
                  >
                    <Text
                      style={[
                        styles.texteAvatar,
                        selectionne && styles.texteAvatarActif,
                      ]}
                    >
                      {technicien.nom.trim().charAt(0).toUpperCase()}
                    </Text>
                  </View>

                  <View style={styles.optionContenu}>
                    <Text
                      style={[
                        styles.texteOption,
                        selectionne && styles.texteOptionActive,
                      ]}
                    >
                      {technicien.nom}
                    </Text>
                    <Text
                      style={[
                        styles.sousTexteOption,
                        selectionne && styles.sousTexteOptionActive,
                      ]}
                    >
                      {technicien.specialite}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.coche,
                      selectionne && styles.cocheActive,
                    ]}
                  >
                    {selectionne ? '✓' : '○'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        {technicienSelectionne && (
          <View style={styles.confirmation}>
            <Text style={styles.texteConfirmation}>
              ✓ Technicien sélectionné
            </Text>
            <Text style={styles.nomSelectionne}>
              {technicienSelectionne.nom}
            </Text>
          </View>
        )}

        <Text style={styles.label}>3. Date de l'intervention</Text>

        <TextInput
          style={styles.input}
          placeholder="AAAA-MM-JJ"
          placeholderTextColor="#9AA6B5"
          value={date}
          onChangeText={setDate}
        />

        <Text style={styles.label}>4. Description de l'intervention</Text>

        <TextInput
          style={[styles.input, styles.zoneTexte]}
          placeholder="Décrivez le travail effectué..."
          placeholderTextColor="#9AA6B5"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
        />

        <TouchableOpacity
          style={styles.boutonPrincipal}
          onPress={enregistrerIntervention}
          activeOpacity={0.85}
        >
          <Text style={styles.texteBoutonPrincipal}>
            {idModification !== null
              ? 'ENREGISTRER LES MODIFICATIONS'
              : "ENREGISTRER L'INTERVENTION"}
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
          <Text style={styles.titreListe}>Historique des interventions</Text>
          <Text style={styles.sousTitreListe}>
            Consultez les opérations enregistrées
          </Text>
        </View>

        <View style={styles.badgeNombre}>
          <Text style={styles.texteBadge}>{interventions.length}</Text>
        </View>
      </View>

      {chargement ? (
        <ActivityIndicator
          size="large"
          color="#2878C8"
          style={styles.indicateur}
        />
      ) : interventions.length === 0 ? (
        <View style={styles.carteVide}>
          <Text style={styles.emojiVide}>📋</Text>
          <Text style={styles.titreVide}>Aucune intervention</Text>
          <Text style={styles.texteVide}>
            Les interventions enregistrées apparaîtront ici.
          </Text>
        </View>
      ) : (
        interventions.map((intervention) => (
          <View key={intervention.id} style={styles.carteIntervention}>
            <View style={styles.enteteIntervention}>
              <View style={styles.iconeIntervention}>
                <Text style={styles.emojiIntervention}>🔧</Text>
              </View>
              <View style={styles.informationsIntervention}>
                <Text style={styles.nomEquipement}>
                  {intervention.equipement_nom ?? 'Équipement inconnu'}
                </Text>
                <Text style={styles.dateIntervention}>
                  📅 {intervention.date}
                </Text>
              </View>
            </View>

            <View style={styles.separateur} />

            <View style={styles.detailBloc}>
              <Text style={styles.labelDetail}>TECHNICIEN ATTRIBUÉ</Text>
              <Text style={styles.detail}>
                {intervention.technicien}
              </Text>
            </View>

            <View style={styles.detailBloc}>
              <Text style={styles.labelDetail}>DESCRIPTION</Text>
              <Text style={styles.descriptionIntervention}>
                {intervention.description}
              </Text>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.boutonModifier}
                onPress={() => preparerModification(intervention)}
                activeOpacity={0.8}
              >
                <Text style={styles.texteModifier}>✎  Modifier</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.boutonSupprimer}
                onPress={() => confirmerSuppression(intervention.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.texteSupprimer}>Supprimer</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      <Text style={styles.piedPage}>
        TECHNOVISION SOLUTIONS • Suivi des interventions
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
  titreFormulaire: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#102D4F',
    flex: 1,
  },
  descriptionFormulaire: {
    color: '#7A8796',
    fontSize: 12,
    marginBottom: 15,
    lineHeight: 18,
  },
  label: {
    color: '#263F5B',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 14,
    marginBottom: 9,
  },
  option: {
    borderWidth: 1,
    borderColor: '#E0E7EF',
    borderRadius: 11,
    padding: 12,
    marginBottom: 8,
    backgroundColor: '#FAFCFE',
  },
  optionActive: {
    backgroundColor: '#12345A',
    borderColor: '#12345A',
  },
  optionLigne: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emojiOption: {
    fontSize: 23,
    marginRight: 12,
  },
  optionContenu: {
    flex: 1,
  },
  texteOption: {
    color: '#263F5B',
    fontSize: 13,
    fontWeight: '600',
  },
  texteOptionActive: {
    color: '#FFFFFF',
  },
  sousTexteOption: {
    color: '#8290A0',
    fontSize: 11,
    marginTop: 4,
  },
  sousTexteOptionActive: {
    color: '#D1E1F2',
  },
  coche: {
    color: '#9AA6B5',
    fontSize: 19,
    marginLeft: 8,
  },
  cocheActive: {
    color: '#FFFFFF',
  },
  avatarTechnicien: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#E4EFFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarTechnicienActif: {
    backgroundColor: '#31577B',
  },
  texteAvatar: {
    color: '#2469A8',
    fontSize: 17,
    fontWeight: 'bold',
  },
  texteAvatarActif: {
    color: '#FFFFFF',
  },
  confirmation: {
    backgroundColor: '#EAF5EF',
    padding: 13,
    borderRadius: 10,
    marginTop: 8,
  },
  texteConfirmation: {
    color: '#25845A',
    fontSize: 11,
    fontWeight: '600',
  },
  nomSelectionne: {
    color: '#176B46',
    fontWeight: 'bold',
    marginTop: 4,
    fontSize: 14,
  },
  messageAide: {
    backgroundColor: '#FFF7E8',
    borderRadius: 9,
    padding: 12,
    marginBottom: 8,
  },
  texteAide: {
    color: '#92651D',
    fontSize: 12,
    lineHeight: 18,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DCE4ED',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    marginBottom: 8,
    backgroundColor: '#FAFCFE',
    color: '#24364B',
  },
  zoneTexte: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  boutonPrincipal: {
    backgroundColor: '#12345A',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  texteBoutonPrincipal: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 0.3,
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
    fontSize: 19,
    fontWeight: 'bold',
    color: '#102D4F',
  },
  sousTitreListe: {
    color: '#8491A0',
    fontSize: 11,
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
  carteIntervention: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 15,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#E8EDF3',
    elevation: 2,
  },
  enteteIntervention: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconeIntervention: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: '#E8F1FB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  emojiIntervention: {
    fontSize: 22,
  },
  informationsIntervention: {
    flex: 1,
  },
  nomEquipement: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#102D4F',
  },
  dateIntervention: {
    color: '#718095',
    fontSize: 11,
    marginTop: 5,
  },
  separateur: {
    height: 1,
    backgroundColor: '#EDF1F5',
    marginVertical: 14,
  },
  detailBloc: {
    marginBottom: 12,
  },
  labelDetail: {
    color: '#8794A3',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.7,
    marginBottom: 5,
  },
  detail: {
    color: '#34485E',
    fontSize: 13,
    fontWeight: '600',
  },
  descriptionIntervention: {
    color: '#5D6D7E',
    fontSize: 12,
    lineHeight: 19,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 5,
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
