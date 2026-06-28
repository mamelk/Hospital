export type Role = 'ADMIN' | 'INFIRMIER';

export interface Utilisateur {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: Role;
  is_active: boolean;
  password?: string;
}

export interface Patient {
  id: number;
  nom: string;
  postnom: string;
  prenom: string;
  sexe: 'M' | 'F';
  date_naissance: string;
  adresse: string;
  telephone: string;
}

export interface Medecin {
  id: number;
  nom: string;
  postnom: string;
  prenom: string;
  specialite: string;
  telephone: string;
}

export interface Chambre {
  id: number;
  numero_chambre: string;
  capacite: number;
}

export interface Hospitalisation {
  id: number;
  date_entree: string;
  date_sortie: string | null;
  motif: string;
  patient_id: number;
  medecin_id: number;
  chambre_id: number;
}

export interface Traitement {
  id: number;
  description: string;
  date_traitement: string;
  hospitalisation_id: number;
}
