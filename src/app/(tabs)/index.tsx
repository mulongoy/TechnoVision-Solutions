
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  obtenirEquipements,
  obtenirInterventions,
  obtenirMaintenances,
  obtenirTechniciens,
} from '../../database/database';

export default function AccueilScreen() {
  const router = useRouter();

  const [equipements, setEquipements] = useState(0);
  const [techniciens, setTechniciens] = useState(0);
  const [interventions, setInterventions] = useState(0);
  const [maintenances, setMaintenances] = useState(0);
  const [chargement, setChargement] = useState(true);

  const chargerStatistiques = useCallback(async () => {
    try {
      setChargement(true);

      const [
        listeEquipements,
        listeTechniciens,
        listeInterventions,
        listeMaintenances,
      ] = await Promise.all([
        obtenirEquipements(),
        obtenirTechniciens(),
        obtenirInterventions(),
        obtenirMaintenances(),
      ]);

      setEquipements(listeEquipements.length);
      setTechniciens(listeTechniciens.length);
      setInterventions(listeInterventions.length);
      setMaintenances(listeMaintenances.length);
    } catch (erreur) {
      console.log('Erreur de chargement des statistiques :', erreur);
    } finally {
      setChargement(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      chargerStatistiques();
    }, [chargerStatistiques])
  );

  const cartes = [
    {
      titre: 'Équipements',
      nombre: equipements,
      icone: '💻',
      couleur: '#2878C8',
      description: 'Parc informatique',
      route: '/equipements' as const,
    },
    {
      titre: 'Techniciens',
      nombre: techniciens,
      icone: '👨‍🔧',
      couleur: '#159B83',
      description: 'Personnel technique',
      route: '/techniciens' as const,
    },
    {
      titre: 'Interventions',
      nombre: interventions,
      icone: '🛠️',
      couleur: '#D58A27',
      description: 'Opérations techniques',
      route: '/interventions' as const,
    },
    {
      titre: 'Maintenances prévues',
      nombre: maintenances,
      icone: '📅',
      couleur: '#7956B8',
      description: 'Planification',
      route: '/planning' as const,
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contenu}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.surTitre}>ESPACE PROFESSIONNEL</Text>
            <Text style={styles.company}>
              TechnoVision
            </Text>
            <Text style={styles.companySuite}>
              SOLUTIONS
            </Text>
          </View>

          <View style={styles.logo}>
            <Text style={styles.logoTexte}>TVS</Text>
          </View>
        </View>

        <View style={styles.separateur} />

        <Text style={styles.welcome}>
          Bienvenue dans votre espace !
        </Text>

        <Text style={styles.subtitle}>
          Gestion et supervision de votre parc informatique.
        </Text>

        <View style={styles.statut}>
          <View style={styles.pointVert} />
          <Text style={styles.statutTexte}>
            Espace de gestion opérationnel
          </Text>
        </View>
      </View>

      <View style={styles.sectionEntete}>
        <View>
          <Text style={styles.sectionTitle}>
            Tableau de bord
          </Text>
          <Text style={styles.sectionDescription}>
            Vue générale de votre activité
          </Text>
        </View>

        <TouchableOpacity
          onPress={chargerStatistiques}
          style={styles.boutonActualiser}
        >
          <Text style={styles.actualiserTexte}>↻ Actualiser</Text>
        </TouchableOpacity>
      </View>

      {chargement ? (
        <View style={styles.chargement}>
          <ActivityIndicator size="large" color="#12345A" />
          <Text style={styles.chargementTexte}>
            Chargement des statistiques...
          </Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {cartes.map((carte) => (
            <TouchableOpacity
              key={carte.titre}
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => router.push(carte.route)}
            >
              <View style={styles.cardEntete}>
                <View
                  style={[
                    styles.iconeContainer,
                    { backgroundColor: `${carte.couleur}18` },
                  ]}
                >
                  <Text style={styles.icon}>
                    {carte.icone}
                  </Text>
                </View>

                <Text style={styles.fleche}>↗</Text>
              </View>

              <Text style={styles.number}>
                {carte.nombre}
              </Text>

              <Text style={styles.label}>
                {carte.titre}
              </Text>

              <Text style={styles.cardDescription}>
                {carte.description}
              </Text>

              <View
                style={[
                  styles.indicateur,
                  { backgroundColor: carte.couleur },
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.info}>
        <View style={styles.infoEntete}>
          <View style={styles.infoIcone}>
            <Text style={styles.infoIconeTexte}>▣</Text>
          </View>

          <View>
            <Text style={styles.infoTitle}>
              État du système
            </Text>
            <Text style={styles.infoSousTitre}>
              Informations générales
            </Text>
          </View>
        </View>

        <View style={styles.ligneInfo}>
          <View style={styles.pointVert} />
          <Text style={styles.infoText}>
            Application initialisée
          </Text>
          <Text style={styles.etatOK}>Actif</Text>
        </View>

        <View style={styles.ligneInfo}>
          <View style={styles.pointBleu} />
          <Text style={styles.infoText}>
            Supervision réseau
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/diagnostic')}
          >
            <Text style={styles.lienInfo}>Vérifier</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.ligneInfo}>
          <View style={styles.pointOrange} />
          <Text style={styles.infoText}>
            Gestion des maintenances
          </Text>
          <Text style={styles.etatInfo}>
            {maintenances} prévue(s)
          </Text>
        </View>
      </View>

      <View style={styles.raccourci}>
        <Text style={styles.raccourciTitre}>
          Accès rapide
        </Text>

        <TouchableOpacity
          style={styles.boutonRaccourci}
          onPress={() => router.push('/techniciens')}
        >
          <Text style={styles.raccourciIcone}>👨‍🔧</Text>
          <Text style={styles.raccourciTexte}>
            Gérer les techniciens
          </Text>
          <Text style={styles.fleche}>→</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.boutonRaccourci}
          onPress={() => router.push('/(tabs)/planning')}
        >
          <Text style={styles.raccourciIcone}>📅</Text>
          <Text style={styles.raccourciTexte}>
            Consulter le planning
          </Text>
          <Text style={styles.fleche}>→</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        TECHNOVISION SOLUTIONS
      </Text>

      <Text style={styles.version}>
        Gestion informatique • Version 1.0 • 2026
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
    paddingBottom: 30,
  },

  header: {
    backgroundColor: '#102D4F',
    paddingHorizontal: 23,
    paddingTop: 30,
    paddingBottom: 27,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  surTitre: {
    color: '#91B5D7',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 7,
  },

  company: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '900',
  },

  companySuite: {
    color: '#5CB9E8',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 5,
    marginTop: 2,
  },

  logo: {
    width: 63,
    height: 63,
    borderRadius: 18,
    backgroundColor: '#21496F',
    borderWidth: 1,
    borderColor: '#49779F',
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoTexte: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '900',
  },

  separateur: {
    height: 1,
    backgroundColor: '#345371',
    marginTop: 23,
    marginBottom: 20,
  },

  welcome: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
  },

  subtitle: {
    color: '#C1D2E2',
    fontSize: 13,
    marginTop: 8,
    lineHeight: 20,
  },

  statut: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1B4163',
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginTop: 19,
  },

  pointVert: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: '#36C58B',
    marginRight: 8,
  },

  statutTexte: {
    color: '#D9E9F5',
    fontSize: 11,
    fontWeight: '600',
  },

  sectionEntete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 18,
    marginTop: 27,
    marginBottom: 17,
  },

  sectionTitle: {
    color: '#173653',
    fontSize: 21,
    fontWeight: '900',
  },

  sectionDescription: {
    color: '#8291A2',
    fontSize: 12,
    marginTop: 5,
  },

  boutonActualiser: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E7EF',
    borderRadius: 9,
    paddingVertical: 9,
    paddingHorizontal: 11,
  },

  actualiserTexte: {
    color: '#2878C8',
    fontSize: 11,
    fontWeight: '700',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },

  card: {
    backgroundColor: '#FFFFFF',
    width: '48%',
    minHeight: 165,
    padding: 15,
    borderRadius: 15,
    marginBottom: 13,
    elevation: 2,
    overflow: 'hidden',
  },

  cardEntete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  iconeContainer: {
    width: 45,
    height: 45,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },

  icon: {
    fontSize: 23,
  },

  fleche: {
    color: '#91A1B2',
    fontSize: 20,
    fontWeight: '600',
  },

  number: {
    color: '#173653',
    fontSize: 29,
    fontWeight: '900',
    marginTop: 14,
  },

  label: {
    color: '#334B62',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 3,
  },

  cardDescription: {
    color: '#94A1AF',
    fontSize: 10,
    marginTop: 5,
  },

  indicateur: {
    height: 3,
    width: 35,
    borderRadius: 5,
    marginTop: 12,
  },

  chargement: {
    padding: 35,
    alignItems: 'center',
  },

  chargementTexte: {
    color: '#64748B',
    marginTop: 12,
    fontSize: 12,
  },

  info: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 13,
    padding: 18,
    borderRadius: 15,
    elevation: 2,
  },

  infoEntete: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
  },

  infoIcone: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EAF2FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  infoIconeTexte: {
    color: '#2878C8',
    fontSize: 22,
    fontWeight: 'bold',
  },

  infoTitle: {
    color: '#173653',
    fontSize: 16,
    fontWeight: '800',
  },

  infoSousTitre: {
    color: '#94A1AF',
    fontSize: 11,
    marginTop: 3,
  },

  ligneInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: '#F0F3F7',
  },

  pointBleu: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: '#2878C8',
    marginRight: 10,
  },

  pointOrange: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: '#E5A13D',
    marginRight: 10,
  },

  infoText: {
    color: '#536579',
    fontSize: 12,
    flex: 1,
  },

  etatOK: {
    color: '#159B70',
    fontSize: 11,
    fontWeight: '800',
  },

  lienInfo: {
    color: '#2878C8',
    fontSize: 11,
    fontWeight: '800',
  },

  etatInfo: {
    color: '#8A6A32',
    fontSize: 11,
    fontWeight: '700',
  },

  raccourci: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 15,
    padding: 17,
    borderRadius: 15,
    elevation: 2,
  },

  raccourciTitre: {
    color: '#173653',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
  },

  boutonRaccourci: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: '#F0F3F7',
  },

  raccourciIcone: {
    fontSize: 19,
    marginRight: 12,
  },

  raccourciTexte: {
    color: '#425A70',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },

  footer: {
    textAlign: 'center',
    color: '#526A80',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginTop: 27,
  },

  version: {
    textAlign: 'center',
    color: '#9AA7B5',
    fontSize: 10,
    marginTop: 6,
  },
});
