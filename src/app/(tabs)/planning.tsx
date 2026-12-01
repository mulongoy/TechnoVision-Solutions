
import { useFocusEffect, useRouter } from 'expo-router';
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
  ajouterMaintenance,
  modifierMaintenance,
  obtenirEquipements,
  obtenirMaintenances,
  supprimerMaintenance,
  type Equipement,
  type Maintenance,
} from '../../database/database';

export default function PlanningScreen() {
  const router = useRouter();

  const [equipements, setEquipements] = useState<Equipement[]>([]);
  const [maintenances, setMaintenances] = useState<Maintenance[]>([]);
  const [equipementId, setEquipementId] = useState<number | null>(null);

  const [date, setDate] = useState('');
  const [type, setType] = useState<'Préventive' | 'Curative'>('Préventive');
  const [commentaire, setCommentaire] = useState('');

  const [idModification, setIdModification] = useState<number | null>(null);
  const [chargement, setChargement] = useState(true);
  const [enregistrement, setEnregistrement] = useState(false);
  const [erreur, setErreur] = useState('');

  function afficherMessage(titre: string, message: string) {
    if (Platform.OS === 'web') {
      window.alert(`${titre}\n\n${message}`);
    } else {
      Alert.alert(titre, message);
    }
  }

  const chargerDonnees = useCallback(async () => {
    try {
      setErreur('');

      const [listeEquipements, listeMaintenances] = await Promise.all([
        obtenirEquipements(),
        obtenirMaintenances(),
      ]);

      setEquipements(listeEquipements);
      setMaintenances(listeMaintenances);
    } catch (error) {
      console.error('Erreur de chargement du planning :', error);
      setErreur('Impossible de charger les équipements et les maintenances.');
    } finally {
      setChargement(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      chargerDonnees();
    }, [chargerDonnees])
  );

  function allerAuxEquipements() {
    router.push('/(tabs)/equipements');
  }

  function reinitialiserFormulaire() {
    setEquipementId(null);
    setDate('');
    setType('Préventive');
    setCommentaire('');
    setIdModification(null);
    setErreur('');
  }

  function modifier(item: Maintenance) {
    setIdModification(item.id);
    setEquipementId(item.equipement_id);

    const partiesDate = item.date.split('-');

    if (partiesDate.length === 3) {
      setDate(`${partiesDate[2]}-${partiesDate[1]}-${partiesDate[0]}`);
    } else {
      setDate(item.date);
    }

    setType(item.type);
    setCommentaire(item.commentaire || '');
    setErreur('');

    afficherMessage(
      'Modification',
      'Les informations de cette maintenance ont été chargées dans le formulaire.'
    );
  }

  async function enregistrerMaintenance() {
    if (equipementId === null) {
      afficherMessage('Attention', 'Veuillez sélectionner un équipement.');
      return;
    }

    if (!/^\d{2}-\d{2}-\d{4}$/.test(date)) {
      afficherMessage(
        'Date incorrecte',
        'Saisissez la date au format JJ-MM-AAAA, par exemple 24-11-2026.'
      );
      return;
    }

    const [jour, mois, annee] = date.split('-').map(Number);
    const dateVerifiee = new Date(annee, mois - 1, jour);

    if (
      dateVerifiee.getFullYear() !== annee ||
      dateVerifiee.getMonth() !== mois - 1 ||
      dateVerifiee.getDate() !== jour
    ) {
      afficherMessage('Date incorrecte', 'Veuillez saisir une date valide.');
      return;
    }

    const datePourBase =
      `${annee}-${String(mois).padStart(2, '0')}-${String(jour).padStart(2, '0')}`;

    try {
      setEnregistrement(true);
      setErreur('');

      if (idModification !== null) {
        await modifierMaintenance(
          idModification,
          equipementId,
          datePourBase,
          type,
          commentaire.trim()
        );

        afficherMessage('Succès', 'Maintenance modifiée avec succès.');
      } else {
        await ajouterMaintenance(
          equipementId,
          datePourBase,
          type,
          commentaire.trim()
        );

        afficherMessage('Succès', 'Maintenance enregistrée avec succès.');
      }

      reinitialiserFormulaire();
      await chargerDonnees();
    } catch (error) {
      console.error('Erreur maintenance :', error);

      const detail =
        error instanceof Error ? error.message : 'Erreur inconnue.';

      setErreur(detail);
      afficherMessage('Erreur', detail);
    } finally {
      setEnregistrement(false);
    }
  }

  function confirmerSuppression(item: Maintenance) {
    const supprimer = async () => {
      try {
        await supprimerMaintenance(item.id);

        if (idModification === item.id) {
          reinitialiserFormulaire();
        }

        await chargerDonnees();
        afficherMessage('Succès', 'Maintenance supprimée avec succès.');
      } catch (error) {
        const detail =
          error instanceof Error ? error.message : 'Erreur inconnue.';

        afficherMessage('Erreur', detail);
      }
    };

    if (Platform.OS === 'web') {
      const confirmation = window.confirm(
        `Voulez-vous vraiment supprimer la maintenance de ${item.equipement_nom || 'cet équipement'} ?`
      );

      if (confirmation) supprimer();
    } else {
      Alert.alert(
        'Confirmation',
        'Voulez-vous vraiment supprimer cette maintenance ?',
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

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contenu}
      keyboardShouldPersistTaps="handled"
    >
      {/* En-tête */}
      <View style={styles.entete}>
        <Text style={styles.surtitre}>TECHNOVISION SOLUTIONS</Text>
        <Text style={styles.titre}>Planning des maintenances</Text>
        <Text style={styles.description}>
          Organisez et suivez les opérations de maintenance de votre parc informatique.
        </Text>

        <View style={styles.statistiques}>
          <View style={styles.statistique}>
            <Text style={styles.statistiqueNombre}>
              {maintenances.length}
            </Text>
            <Text style={styles.statistiqueTexte}>Maintenances planifiées</Text>
          </View>

          <View style={styles.separateurStatistique} />

          <View style={styles.statistique}>
            <Text style={styles.statistiqueNombre}>
              {equipements.length}
            </Text>
            <Text style={styles.statistiqueTexte}>Équipements disponibles</Text>
          </View>
        </View>
      </View>

      {/* Formulaire */}
      <View style={styles.carte}>
        <View style={styles.titreSection}>
          <View style={styles.iconeSection}>
            <Text style={styles.iconeSectionTexte}>+</Text>
          </View>

          <View style={styles.titreSectionInfos}>
            <Text style={styles.titreCarte}>
              {idModification !== null
                ? 'Modifier une maintenance'
                : 'Nouvelle maintenance'}
            </Text>
            <Text style={styles.sousTitreCarte}>
              Renseignez les informations ci-dessous
            </Text>
          </View>
        </View>

        {/* Équipement */}
        <Text style={styles.etape}>01 — Équipement concerné</Text>

        {chargement ? (
          <ActivityIndicator color="#2878C8" style={styles.indicateur} />
        ) : equipements.length === 0 ? (
          <View style={styles.vide}>
            <Text style={styles.iconeVide}>!</Text>
            <Text style={styles.messageVide}>
              Aucun équipement enregistré
            </Text>
            <Text style={styles.aide}>
              Ajoutez d'abord un équipement avant de planifier une maintenance.
            </Text>

            <TouchableOpacity
              style={styles.boutonSecondaire}
              onPress={allerAuxEquipements}
            >
              <Text style={styles.boutonSecondaireTexte}>
                + Ajouter un équipement
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={styles.aide}>
              Sélectionnez l'équipement à entretenir.
            </Text>

            {equipements.map((item) => {
              const selectionne = equipementId === item.id;

              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.equipement,
                    selectionne && styles.equipementSelectionne,
                  ]}
                  onPress={() => setEquipementId(item.id)}
                >
                  <View style={styles.equipementIcone}>
                    <Text style={styles.equipementIconeTexte}>▣</Text>
                  </View>

                  <View style={styles.equipementInfos}>
                    <Text
                      style={[
                        styles.equipementNom,
                        selectionne && styles.texteBlanc,
                      ]}
                    >
                      {item.nom}
                    </Text>
                    <Text
                      style={[
                        styles.equipementDetails,
                        selectionne && styles.detailsBlanc,
                      ]}
                    >
                      {item.type} · {item.localisation}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.coche,
                      selectionne && styles.cocheSelectionnee,
                    ]}
                  >
                    {selectionne ? '✓' : '○'}
                  </Text>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={styles.lienEquipement}
              onPress={allerAuxEquipements}
            >
              <Text style={styles.lienEquipementTexte}>
                + Ajouter un autre équipement
              </Text>
            </TouchableOpacity>
          </>
        )}

        {equipementId !== null && (
          <View style={styles.selectionConfirmation}>
            <Text style={styles.selectionConfirmationTexte}>
              Équipement sélectionné :{' '}
              {equipements.find((e) => e.id === equipementId)?.nom}
            </Text>
          </View>
        )}

        {/* Date */}
        <Text style={styles.etape}>02 — Date de maintenance</Text>

        <TextInput
          style={styles.input}
          placeholder="JJ-MM-AAAA (ex. 24-11-2026)"
          placeholderTextColor="#9AA7B5"
          value={date}
          onChangeText={setDate}
          keyboardType="numeric"
          maxLength={10}
        />

        <Text style={styles.aide}>
          Indiquez la date prévue au format jour-mois-année.
        </Text>

        {/* Type */}
        <Text style={styles.etape}>03 — Type de maintenance</Text>

        <View style={styles.types}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              type === 'Préventive' && styles.preventiveActive,
            ]}
            onPress={() => setType('Préventive')}
          >
            <Text style={styles.typeIcone}>🛠</Text>
            <Text
              style={[
                styles.typeNom,
                type === 'Préventive' && styles.texteBlanc,
              ]}
            >
              Préventive
            </Text>
            <Text
              style={[
                styles.typeDescription,
                type === 'Préventive' && styles.detailsBlanc,
              ]}
            >
              Entretien régulier
            </Text>
            {type === 'Préventive' && (
              <Text style={styles.typeCoche}>✓ Sélectionnée</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeButton,
              type === 'Curative' && styles.curativeActive,
            ]}
            onPress={() => setType('Curative')}
          >
            <Text style={styles.typeIcone}>🔧</Text>
            <Text
              style={[
                styles.typeNom,
                type === 'Curative' && styles.texteBlanc,
              ]}
            >
              Curative
            </Text>
            <Text
              style={[
                styles.typeDescription,
                type === 'Curative' && styles.detailsBlanc,
              ]}
            >
              Réparation d'une panne
            </Text>
            {type === 'Curative' && (
              <Text style={styles.typeCoche}>✓ Sélectionnée</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Commentaire */}
        <Text style={styles.etape}>04 — Commentaire</Text>

        <TextInput
          style={[styles.input, styles.commentaire]}
          placeholder="Description ou détails de la maintenance..."
          placeholderTextColor="#9AA7B5"
          value={commentaire}
          onChangeText={setCommentaire}
          multiline
          textAlignVertical="top"
        />

        {erreur !== '' && (
          <Text style={styles.erreur}>{erreur}</Text>
        )}

        {/* Boutons */}
        <TouchableOpacity
          style={[
            styles.boutonEnregistrer,
            (equipementId === null || enregistrement) &&
              styles.boutonDesactive,
          ]}
          onPress={enregistrerMaintenance}
          disabled={equipementId === null || enregistrement}
        >
          {enregistrement ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.boutonEnregistrerTexte}>
              {idModification !== null
                ? 'Enregistrer les modifications'
                : 'Enregistrer la maintenance'}
            </Text>
          )}
        </TouchableOpacity>

        {idModification !== null && (
          <TouchableOpacity
            style={styles.boutonAnnuler}
            onPress={reinitialiserFormulaire}
          >
            <Text style={styles.boutonAnnulerTexte}>
              Annuler la modification
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Liste des maintenances */}
      <View style={styles.listeEntete}>
        <View>
          <Text style={styles.listeTitre}>Maintenances planifiées</Text>
          <Text style={styles.listeDescription}>
            Historique des opérations programmées
          </Text>
        </View>

        <View style={styles.compteur}>
          <Text style={styles.compteurTexte}>{maintenances.length}</Text>
        </View>
      </View>

      {chargement ? (
        <ActivityIndicator color="#2878C8" style={styles.indicateur} />
      ) : maintenances.length === 0 ? (
        <View style={styles.videListe}>
          <Text style={styles.videListeIcone}>▤</Text>
          <Text style={styles.videListeTitre}>
            Aucune maintenance planifiée
          </Text>
          <Text style={styles.aide}>
            Les maintenances que vous enregistrerez apparaîtront ici.
          </Text>
        </View>
      ) : (
        maintenances.map((item) => (
          <View key={item.id} style={styles.maintenanceCard}>
            <View style={styles.maintenanceEntete}>
              <View style={styles.maintenanceIcone}>
                <Text style={styles.maintenanceIconeTexte}>⚙</Text>
              </View>

              <View style={styles.maintenanceTitreBloc}>
                <Text style={styles.maintenanceNom}>
                  {item.equipement_nom || 'Équipement inconnu'}
                </Text>
                <Text style={styles.maintenanceDate}>
                  Date : {item.date.split('-').reverse().join('-')}
                </Text>
              </View>
            </View>

            <View style={styles.badges}>
              <View
                style={[
                  styles.badgeType,
                  item.type === 'Préventive'
                    ? styles.badgePreventive
                    : styles.badgeCurative,
                ]}
              >
                <Text
                  style={[
                    styles.badgeTypeTexte,
                    item.type === 'Préventive'
                      ? styles.badgePreventiveTexte
                      : styles.badgeCurativeTexte,
                  ]}
                >
                  {item.type}
                </Text>
              </View>
            </View>

            <Text style={styles.commentaireTitre}>Commentaire</Text>
            <Text style={styles.maintenanceCommentaire}>
              {item.commentaire || 'Aucun commentaire renseigné.'}
            </Text>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.boutonModifier}
                onPress={() => modifier(item)}
              >
                <Text style={styles.actionTexte}>Modifier</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.boutonSupprimer}
                onPress={() => confirmerSuppression(item)}
              >
                <Text style={styles.actionTexte}>Supprimer</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      <Text style={styles.piedPage}>
        TECHNOVISION SOLUTIONS · Gestion du parc informatique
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
    padding: 16,
    paddingBottom: 35,
  },
  entete: {
    backgroundColor: '#102D4F',
    padding: 22,
    borderRadius: 18,
    marginBottom: 20,
  },
  surtitre: {
    color: '#A9C9E8',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 9,
  },
  titre: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 9,
  },
  description: {
    color: '#D5E2EF',
    fontSize: 13,
    lineHeight: 20,
  },
  statistiques: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 23,
    paddingTop: 17,
    borderTopWidth: 1,
    borderTopColor: '#36516F',
  },
  statistique: {
    flex: 1,
  },
  statistiqueNombre: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },
  statistiqueTexte: {
    color: '#C5D5E5',
    fontSize: 11,
    marginTop: 4,
  },
  separateurStatistique: {
    width: 1,
    height: 38,
    backgroundColor: '#526A84',
    marginHorizontal: 14,
  },
  carte: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#E5EAF0',
    marginBottom: 25,
    elevation: 2,
    shadowColor: '#102D4F',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  titreSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconeSection: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#E7F1FC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconeSectionTexte: {
    color: '#2878C8',
    fontSize: 27,
    fontWeight: 'bold',
  },
  titreSectionInfos: {
    flex: 1,
  },
  titreCarte: {
    color: '#102D4F',
    fontSize: 18,
    fontWeight: 'bold',
  },
  sousTitreCarte: {
    color: '#8290A0',
    fontSize: 12,
    marginTop: 4,
  },
  etape: {
    color: '#102D4F',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 22,
    marginBottom: 11,
  },
  aide: {
    color: '#7B8998',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 11,
  },
  indicateur: {
    marginVertical: 20,
  },
  vide: {
    backgroundColor: '#F3F6FA',
    padding: 18,
    borderRadius: 13,
    alignItems: 'center',
  },
  iconeVide: {
    fontSize: 26,
    color: '#D97706',
    fontWeight: 'bold',
    marginBottom: 7,
  },
  messageVide: {
    color: '#102D4F',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  boutonSecondaire: {
    backgroundColor: '#102D4F',
    padding: 13,
    borderRadius: 9,
    marginTop: 13,
    width: '100%',
    alignItems: 'center',
  },
  boutonSecondaireTexte: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  equipement: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E6ED',
    borderRadius: 12,
    padding: 12,
    marginBottom: 9,
  },
  equipementSelectionne: {
    backgroundColor: '#102D4F',
    borderColor: '#102D4F',
  },
  equipementIcone: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#E8F1FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  equipementIconeTexte: {
    color: '#2878C8',
    fontSize: 21,
    fontWeight: 'bold',
  },
  equipementInfos: {
    flex: 1,
  },
  equipementNom: {
    color: '#102D4F',
    fontSize: 14,
    fontWeight: 'bold',
  },
  equipementDetails: {
    color: '#7B8998',
    fontSize: 11,
    marginTop: 4,
  },
  coche: {
    color: '#2878C8',
    fontSize: 22,
    marginLeft: 8,
  },
  cocheSelectionnee: {
    color: '#FFFFFF',
  },
  texteBlanc: {
    color: '#FFFFFF',
  },
  detailsBlanc: {
    color: '#D5E2EF',
  },
  lienEquipement: {
    paddingVertical: 11,
    alignItems: 'center',
  },
  lienEquipementTexte: {
    color: '#2878C8',
    fontWeight: 'bold',
    fontSize: 12,
  },
  selectionConfirmation: {
    backgroundColor: '#EAF4EE',
    padding: 11,
    borderRadius: 9,
    marginTop: 9,
  },
  selectionConfirmationTexte: {
    color: '#237344',
    fontSize: 12,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DCE4EC',
    borderRadius: 10,
    padding: 14,
    backgroundColor: '#F9FBFD',
    color: '#24364A',
    fontSize: 14,
  },
  types: {
    flexDirection: 'row',
    gap: 10,
  },
  typeButton: {
    flex: 1,
    minHeight: 125,
    borderWidth: 1,
    borderColor: '#DCE4EC',
    backgroundColor: '#F9FBFD',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  preventiveActive: {
    backgroundColor: '#102D4F',
    borderColor: '#102D4F',
  },
  curativeActive: {
    backgroundColor: '#B94747',
    borderColor: '#B94747',
  },
  typeIcone: {
    fontSize: 23,
    marginBottom: 7,
  },
  typeNom: {
    color: '#102D4F',
    fontSize: 14,
    fontWeight: 'bold',
  },
  typeDescription: {
    color: '#7B8998',
    fontSize: 10,
    marginTop: 6,
    textAlign: 'center',
  },
  typeCoche: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 7,
  },
  commentaire: {
    minHeight: 105,
    paddingTop: 13,
  },
  boutonEnregistrer: {
    backgroundColor: '#2878C8',
    padding: 16,
    borderRadius: 11,
    alignItems: 'center',
    marginTop: 22,
  },
  boutonDesactive: {
    backgroundColor: '#9BAABA',
  },
  boutonEnregistrerTexte: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  boutonAnnuler: {
    backgroundColor: '#EAF0F6',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  boutonAnnulerTexte: {
    color: '#102D4F',
    fontWeight: 'bold',
  },
  erreur: {
    color: '#C0392B',
    fontSize: 12,
    marginTop: 12,
  },
  listeEntete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  listeTitre: {
    color: '#102D4F',
    fontSize: 19,
    fontWeight: 'bold',
  },
  listeDescription: {
    color: '#8290A0',
    fontSize: 11,
    marginTop: 4,
  },
  compteur: {
    backgroundColor: '#DCEBFA',
    minWidth: 37,
    height: 37,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  compteurTexte: {
    color: '#2878C8',
    fontSize: 15,
    fontWeight: 'bold',
  },
  videListe: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5EAF0',
  },
  videListeIcone: {
    fontSize: 32,
    color: '#9AAABD',
    marginBottom: 9,
  },
  videListeTitre: {
    color: '#102D4F',
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 7,
  },
  maintenanceCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5EAF0',
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#102D4F',
    shadowOpacity: 0.04,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  maintenanceEntete: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  maintenanceIcone: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: '#E8F1FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  maintenanceIconeTexte: {
    color: '#2878C8',
    fontSize: 22,
  },
  maintenanceTitreBloc: {
    flex: 1,
  },
  maintenanceNom: {
    color: '#102D4F',
    fontSize: 15,
    fontWeight: 'bold',
  },
  maintenanceDate: {
    color: '#7B8998',
    fontSize: 12,
    marginTop: 5,
  },
  badges: {
    flexDirection: 'row',
    marginTop: 13,
    marginBottom: 12,
  },
  badgeType: {
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 20,
  },
  badgePreventive: {
    backgroundColor: '#E4F4EA',
  },
  badgeCurative: {
    backgroundColor: '#FCEAEA',
  },
  badgeTypeTexte: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  badgePreventiveTexte: {
    color: '#237344',
  },
  badgeCurativeTexte: {
    color: '#B94747',
  },
  commentaireTitre: {
    color: '#102D4F',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  maintenanceCommentaire: {
    color: '#6D7B89',
    fontSize: 12,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  boutonModifier: {
    flex: 1,
    backgroundColor: '#2878C8',
    padding: 12,
    borderRadius: 9,
    alignItems: 'center',
  },
  boutonSupprimer: {
    flex: 1,
    backgroundColor: '#B94747',
    padding: 12,
    borderRadius: 9,
    alignItems: 'center',
  },
  actionTexte: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  piedPage: {
    color: '#9AA7B5',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 20,
  },
});
