
import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

let dbPromise: ReturnType<typeof SQLite.openDatabaseAsync> | null = null;

function obtenirConnexion() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('technovision.db');
  }
  return dbPromise;
}

const CLE_WEB = 'technovision_equipements';
const CLE_MAINTENANCES_WEB = 'technovision_maintenances';
const CLE_TECHNICIENS_WEB = 'technovision_techniciens';
const CLE_INTERVENTIONS_WEB = 'technovision_interventions';

// TYPES

export type Equipement = {
  id: number;
  nom: string;
  type: string;
  adresse_ip: string;
  localisation: string;
  date_installation: string;
};

export type Maintenance = {
  id: number;
  equipement_id: number;
  equipement_nom?: string;
  date: string;
  type: 'Préventive' | 'Curative';
  commentaire: string;
};

export type Technicien = {
  id: number;
  nom: string;
  specialite: string;
};

export type Intervention = {
  id: number;
  equipement_id: number;
  equipement_nom?: string;
  date: string;
  description: string;
  technicien: string;
};

// LECTURE DES DONNEES WEB

function lireEquipementsWeb(): Equipement[] {
  try {
    const donnees = localStorage.getItem(CLE_WEB);
    return donnees ? JSON.parse(donnees) : [];
  } catch {
    return [];
  }
}

function lireMaintenancesWeb(): Maintenance[] {
  try {
    const donnees = localStorage.getItem(CLE_MAINTENANCES_WEB);
    return donnees ? JSON.parse(donnees) : [];
  } catch {
    return [];
  }
}

function lireTechniciensWeb(): Technicien[] {
  try {
    const donnees = localStorage.getItem(CLE_TECHNICIENS_WEB);
    return donnees ? JSON.parse(donnees) : [];
  } catch {
    return [];
  }
}

function lireInterventionsWeb(): Intervention[] {
  try {
    const donnees = localStorage.getItem(CLE_INTERVENTIONS_WEB);
    return donnees ? JSON.parse(donnees) : [];
  } catch {
    return [];
  }
}

// INITIALISATION DE LA BASE DE DONNEES

let initialisation: Promise<void> | null = null;

export async function initialiserBaseDeDonnees() {
  if (Platform.OS === 'web') return;

  if (!initialisation) {
    initialisation = (async () => {
      const db = await obtenirConnexion();

      await db.execAsync(`
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS equipements (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nom TEXT NOT NULL,
          type TEXT NOT NULL,
          adresse_ip TEXT,
          localisation TEXT NOT NULL,
          date_installation TEXT
        );

        CREATE TABLE IF NOT EXISTS techniciens (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nom TEXT NOT NULL,
          specialite TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS interventions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          equipement_id INTEGER NOT NULL,
          date TEXT NOT NULL,
          description TEXT NOT NULL,
          technicien TEXT NOT NULL,
          FOREIGN KEY (equipement_id)
            REFERENCES equipements(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS maintenance_planifiee (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          equipement_id INTEGER NOT NULL,
          date TEXT NOT NULL,
          type TEXT NOT NULL,
          commentaire TEXT,
          FOREIGN KEY (equipement_id)
            REFERENCES equipements(id) ON DELETE CASCADE
        );
      `);

      console.log('Base SQLite initialisée.');
    })();
  }

  await initialisation;
}

// -----------------------------
// GESTION DES EQUIPEMENTS
// -----------------------------

export async function ajouterEquipement(
  nom: string,
  type: string,
  adresse_ip: string,
  localisation: string
) {
  const date = new Date().toISOString().split('T')[0];

  if (Platform.OS === 'web') {
    const equipements = lireEquipementsWeb();

    const nouvelEquipement: Equipement = {
      id: equipements.length > 0
        ? Math.max(...equipements.map((e) => e.id)) + 1
        : 1,
      nom,
      type,
      adresse_ip,
      localisation,
      date_installation: date,
    };

    localStorage.setItem(
      CLE_WEB,
      JSON.stringify([nouvelEquipement, ...equipements])
    );

    return nouvelEquipement;
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.runAsync(
    `INSERT INTO equipements
    (nom, type, adresse_ip, localisation, date_installation)
    VALUES (?, ?, ?, ?, ?)`,
    nom,
    type,
    adresse_ip,
    localisation,
    date
  );
}

export async function obtenirEquipements(): Promise<Equipement[]> {
  if (Platform.OS === 'web') {
    return lireEquipementsWeb();
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.getAllAsync<Equipement>(
    'SELECT * FROM equipements ORDER BY id DESC'
  );
}

export async function supprimerEquipement(id: number) {
  if (Platform.OS === 'web') {
    const equipements = lireEquipementsWeb().filter(
      (equipement) => equipement.id !== id
    );

    const maintenances = lireMaintenancesWeb().filter(
      (maintenance) => maintenance.equipement_id !== id
    );

    const interventions = lireInterventionsWeb().filter(
      (intervention) => intervention.equipement_id !== id
    );

    localStorage.setItem(CLE_WEB, JSON.stringify(equipements));
    localStorage.setItem(
      CLE_MAINTENANCES_WEB,
      JSON.stringify(maintenances)
    );
    localStorage.setItem(
      CLE_INTERVENTIONS_WEB,
      JSON.stringify(interventions)
    );

    return;
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.runAsync(
    'DELETE FROM equipements WHERE id = ?',
    id
  );
}

export async function modifierEquipement(
  id: number,
  nom: string,
  type: string,
  adresse_ip: string,
  localisation: string
) {
  if (Platform.OS === 'web') {
    const equipements = lireEquipementsWeb();

    const equipementsModifies = equipements.map((equipement) =>
      equipement.id === id
        ? { ...equipement, nom, type, adresse_ip, localisation }
        : equipement
    );

    localStorage.setItem(
      CLE_WEB,
      JSON.stringify(equipementsModifies)
    );

    return;
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.runAsync(
    `UPDATE equipements
     SET nom = ?, type = ?, adresse_ip = ?, localisation = ?
     WHERE id = ?`,
    nom,
    type,
    adresse_ip,
    localisation,
    id
  );
}

// -----------------------------
// GESTION DU PLANNING
// -----------------------------

export async function ajouterMaintenance(
  equipement_id: number,
  date: string,
  type: 'Préventive' | 'Curative',
  commentaire: string
) {
  if (Platform.OS === 'web') {
    const equipements = lireEquipementsWeb();

    if (!equipements.some((e) => e.id === equipement_id)) {
      throw new Error('Équipement introuvable.');
    }

    const maintenances = lireMaintenancesWeb();

    const nouvelleMaintenance: Maintenance = {
      id: maintenances.length > 0
        ? Math.max(...maintenances.map((m) => m.id)) + 1
        : 1,
      equipement_id,
      date,
      type,
      commentaire,
    };

    localStorage.setItem(
      CLE_MAINTENANCES_WEB,
      JSON.stringify([nouvelleMaintenance, ...maintenances])
    );

    return nouvelleMaintenance;
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.runAsync(
    `INSERT INTO maintenance_planifiee
    (equipement_id, date, type, commentaire)
    VALUES (?, ?, ?, ?)`,
    equipement_id,
    date,
    type,
    commentaire
  );
}

export async function obtenirMaintenances(): Promise<Maintenance[]> {
  if (Platform.OS === 'web') {
    const equipements = lireEquipementsWeb();

    return lireMaintenancesWeb()
      .map((maintenance) => ({
        ...maintenance,
        equipement_nom: equipements.find(
          (e) => e.id === maintenance.equipement_id
        )?.nom ?? 'Équipement inconnu',
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.getAllAsync<Maintenance>(
    `SELECT
       maintenance_planifiee.*,
       equipements.nom AS equipement_nom
     FROM maintenance_planifiee
     INNER JOIN equipements
       ON equipements.id = maintenance_planifiee.equipement_id
     ORDER BY maintenance_planifiee.date ASC`
  );
}

// NOUVELLE FONCTION : MODIFIER UNE MAINTENANCE

export async function modifierMaintenance(
  id: number,
  equipement_id: number,
  date: string,
  type: 'Préventive' | 'Curative',
  commentaire: string
) {
  if (Platform.OS === 'web') {
    const equipements = lireEquipementsWeb();

    if (!equipements.some((e) => e.id === equipement_id)) {
      throw new Error('Équipement introuvable.');
    }

    const maintenances = lireMaintenancesWeb();

    const modifiees = maintenances.map((maintenance) =>
      maintenance.id === id
        ? { ...maintenance, equipement_id, date, type, commentaire }
        : maintenance
    );

    localStorage.setItem(
      CLE_MAINTENANCES_WEB,
      JSON.stringify(modifiees)
    );

    return;
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.runAsync(
    `UPDATE maintenance_planifiee
     SET equipement_id = ?, date = ?, type = ?, commentaire = ?
     WHERE id = ?`,
    equipement_id,
    date,
    type,
    commentaire,
    id
  );
}

// NOUVELLE FONCTION : SUPPRIMER UNE MAINTENANCE

export async function supprimerMaintenance(id: number) {
  if (Platform.OS === 'web') {
    const maintenances = lireMaintenancesWeb().filter(
      (maintenance) => maintenance.id !== id
    );

    localStorage.setItem(
      CLE_MAINTENANCES_WEB,
      JSON.stringify(maintenances)
    );

    return;
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.runAsync(
    'DELETE FROM maintenance_planifiee WHERE id = ?',
    id
  );
}

// -----------------------------
// GESTION DES TECHNICIENS
// -----------------------------

export async function ajouterTechnicien(
  nom: string,
  specialite: string
) {
  if (Platform.OS === 'web') {
    const techniciens = lireTechniciensWeb();

    const nouveauTechnicien: Technicien = {
      id: techniciens.length > 0
        ? Math.max(...techniciens.map((t) => t.id)) + 1
        : 1,
      nom,
      specialite,
    };

    localStorage.setItem(
      CLE_TECHNICIENS_WEB,
      JSON.stringify([nouveauTechnicien, ...techniciens])
    );

    return nouveauTechnicien;
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.runAsync(
    'INSERT INTO techniciens (nom, specialite) VALUES (?, ?)',
    nom,
    specialite
  );
}

export async function obtenirTechniciens(): Promise<Technicien[]> {
  if (Platform.OS === 'web') {
    return lireTechniciensWeb();
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.getAllAsync<Technicien>(
    'SELECT * FROM techniciens ORDER BY id DESC'
  );
}

export async function modifierTechnicien(
  id: number,
  nom: string,
  specialite: string
) {
  if (Platform.OS === 'web') {
    const techniciens = lireTechniciensWeb();

    const techniciensModifies = techniciens.map((technicien) =>
      technicien.id === id
        ? { ...technicien, nom, specialite }
        : technicien
    );

    localStorage.setItem(
      CLE_TECHNICIENS_WEB,
      JSON.stringify(techniciensModifies)
    );

    return;
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.runAsync(
    `UPDATE techniciens
     SET nom = ?, specialite = ?
     WHERE id = ?`,
    nom,
    specialite,
    id
  );
}

export async function supprimerTechnicien(id: number) {
  if (Platform.OS === 'web') {
    const techniciens = lireTechniciensWeb().filter(
      (technicien) => technicien.id !== id
    );

    localStorage.setItem(
      CLE_TECHNICIENS_WEB,
      JSON.stringify(techniciens)
    );

    return;
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.runAsync(
    'DELETE FROM techniciens WHERE id = ?',
    id
  );
}

// -----------------------------
// GESTION DES INTERVENTIONS
// -----------------------------

export async function ajouterIntervention(
  equipement_id: number,
  date: string,
  description: string,
  technicien: string
) {
  if (Platform.OS === 'web') {
    const equipements = lireEquipementsWeb();

    if (!equipements.some((e) => e.id === equipement_id)) {
      throw new Error('Équipement introuvable.');
    }

    const interventions = lireInterventionsWeb();

    const nouvelleIntervention: Intervention = {
      id: interventions.length > 0
        ? Math.max(...interventions.map((i) => i.id)) + 1
        : 1,
      equipement_id,
      date,
      description,
      technicien,
    };

    localStorage.setItem(
      CLE_INTERVENTIONS_WEB,
      JSON.stringify([nouvelleIntervention, ...interventions])
    );

    return nouvelleIntervention;
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.runAsync(
    `INSERT INTO interventions
    (equipement_id, date, description, technicien)
    VALUES (?, ?, ?, ?)`,
    equipement_id,
    date,
    description,
    technicien
  );
}

export async function obtenirInterventions(): Promise<Intervention[]> {
  if (Platform.OS === 'web') {
    const equipements = lireEquipementsWeb();

    return lireInterventionsWeb().map((intervention) => ({
      ...intervention,
      equipement_nom: equipements.find(
        (e) => e.id === intervention.equipement_id
      )?.nom ?? 'Équipement inconnu',
    }));
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.getAllAsync<Intervention>(
    `SELECT interventions.*,
            equipements.nom AS equipement_nom
     FROM interventions
     LEFT JOIN equipements
       ON equipements.id = interventions.equipement_id
     ORDER BY interventions.id DESC`
  );
}

export async function modifierIntervention(
  id: number,
  equipement_id: number,
  date: string,
  description: string,
  technicien: string
) {
  if (Platform.OS === 'web') {
    const interventions = lireInterventionsWeb();

    const modifiees = interventions.map((intervention) =>
      intervention.id === id
        ? { ...intervention, equipement_id, date, description, technicien }
        : intervention
    );

    localStorage.setItem(
      CLE_INTERVENTIONS_WEB,
      JSON.stringify(modifiees)
    );

    return;
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.runAsync(
    `UPDATE interventions
     SET equipement_id = ?, date = ?, description = ?, technicien = ?
     WHERE id = ?`,
    equipement_id,
    date,
    description,
    technicien,
    id
  );
}

export async function supprimerIntervention(id: number) {
  if (Platform.OS === 'web') {
    const interventions = lireInterventionsWeb().filter(
      (intervention) => intervention.id !== id
    );

    localStorage.setItem(
      CLE_INTERVENTIONS_WEB,
      JSON.stringify(interventions)
    );

    return;
  }

  await initialiserBaseDeDonnees();
  const db = await obtenirConnexion();

  return await db.runAsync(
    'DELETE FROM interventions WHERE id = ?',
    id
  );
}
