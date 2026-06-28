import { Utilisateur, Patient, Medecin, Chambre, Hospitalisation, Traitement } from '../types';

export const initialUtilisateurs: Utilisateur[] = [
  {
    id: 1,
    username: 'admin_marc',
    email: 'm.dubois@hopital.org',
    first_name: 'Marc',
    last_name: 'Dubois',
    role: 'ADMIN',
    is_active: true,
    password: 'admin_marc'
  },
  {
    id: 2,
    username: 'inf_lucie',
    email: 'l.mbemba@hopital.org',
    first_name: 'Lucie',
    last_name: 'Mbemba',
    role: 'INFIRMIER',
    is_active: true,
    password: 'inf_lucie'
  },
  {
    id: 3,
    username: 'inf_jean',
    email: 'j.kadi@hopital.org',
    first_name: 'Jean',
    last_name: 'Kadi',
    role: 'INFIRMIER',
    is_active: true,
    password: 'inf_jean'
  }
];

export const initialPatients: Patient[] = [
  {
    id: 1,
    nom: 'Kabasele',
    postnom: 'Mutombo',
    prenom: 'Félix',
    sexe: 'M',
    date_naissance: '1985-04-12',
    adresse: 'Gombe, Kinshasa',
    telephone: '+243 812 345 678'
  },
  {
    id: 2,
    nom: 'Mwamba',
    postnom: 'Kabongo',
    prenom: 'Sarah',
    sexe: 'F',
    date_naissance: '1992-08-24',
    adresse: 'Limete, Kinshasa',
    telephone: '+243 897 123 456'
  },
  {
    id: 3,
    nom: 'Ngalula',
    postnom: 'Tshibangu',
    prenom: 'Ruth',
    sexe: 'F',
    date_naissance: '1978-11-03',
    adresse: 'Ngaliema, Kinshasa',
    telephone: '+243 824 556 789'
  },
  {
    id: 4,
    nom: 'Ilunga',
    postnom: 'Kalonji',
    prenom: 'David',
    sexe: 'M',
    date_naissance: '1990-01-15',
    adresse: 'Bandalungwa, Kinshasa',
    telephone: '+243 815 990 112'
  },
  {
    id: 5,
    nom: 'Mbuyi',
    postnom: 'Kazadi',
    prenom: 'Jean-Paul',
    sexe: 'M',
    date_naissance: '1965-06-30',
    adresse: 'Barumbu, Kinshasa',
    telephone: '+243 855 443 221'
  },
  {
    id: 6,
    nom: 'Banza',
    postnom: 'Kapinga',
    prenom: 'Esther',
    sexe: 'F',
    date_naissance: '2001-09-18',
    adresse: 'Kintambo, Kinshasa',
    telephone: '+243 841 223 344'
  },
  {
    id: 7,
    nom: 'Tshilombo',
    postnom: 'Tshisekedi',
    prenom: 'Christian',
    sexe: 'M',
    date_naissance: '1988-12-25',
    adresse: 'Gombe, Kinshasa',
    telephone: '+243 811 112 233'
  },
  {
    id: 8,
    nom: 'Muteba',
    postnom: 'Kabasele',
    prenom: 'Nathalie',
    sexe: 'F',
    date_naissance: '1995-03-08',
    adresse: 'Lingwala, Kinshasa',
    telephone: '+243 899 778 899'
  },
  {
    id: 9,
    nom: 'Lola',
    postnom: 'Pandi',
    prenom: 'Grace',
    sexe: 'F',
    date_naissance: '1997-07-07',
    adresse: 'Ngaliema, Kinshasa',
    telephone: '+243 821 212 121'
  },
  {
    id: 10,
    nom: 'Bofosa',
    postnom: 'Yoka',
    prenom: 'Antoine',
    sexe: 'M',
    date_naissance: '1970-05-14',
    adresse: 'Ndjili, Kinshasa',
    telephone: '+243 812 987 654'
  },
  {
    id: 11,
    nom: 'Mavungu',
    postnom: 'Pholo',
    prenom: 'Simon',
    sexe: 'M',
    date_naissance: '1980-10-22',
    adresse: 'Matete, Kinshasa',
    telephone: '+243 855 009 988'
  }
];

export const initialMedecins: Medecin[] = [
  {
    id: 1,
    nom: 'Kambale',
    postnom: 'Vihamba',
    prenom: 'Moïse',
    specialite: 'Cardiologie',
    telephone: '+243 810 001 002'
  },
  {
    id: 2,
    nom: 'Mbuyu',
    postnom: 'Kasongo',
    prenom: 'Chantal',
    specialite: 'Pédiatrie',
    telephone: '+243 820 002 003'
  },
  {
    id: 3,
    nom: 'Ndombe',
    postnom: 'Bokolombe',
    prenom: 'Patrick',
    specialite: 'Médecine Générale',
    telephone: '+243 830 003 004'
  },
  {
    id: 4,
    nom: 'Tshiala',
    postnom: 'Kabongo',
    prenom: 'Nathalie',
    specialite: 'Gynécologie',
    telephone: '+243 840 004 005'
  },
  {
    id: 5,
    nom: 'Nlandu',
    postnom: 'Makoso',
    prenom: 'Guy',
    specialite: 'Chirurgie',
    telephone: '+243 850 005 006'
  }
];

export const initialChambres: Chambre[] = [
  { id: 1, numero_chambre: '101', capacite: 2 },
  { id: 2, numero_chambre: '102', capacite: 1 },
  { id: 3, numero_chambre: '103', capacite: 3 },
  { id: 4, numero_chambre: '104', capacite: 2 },
  { id: 5, numero_chambre: '201', capacite: 1 },
  { id: 6, numero_chambre: '202', capacite: 4 }
];

export const initialHospitalisations: Hospitalisation[] = [
  {
    id: 1,
    date_entree: '2026-06-20T10:00',
    date_sortie: null,
    motif: 'Crise d\'hypertension artérielle sévère.',
    patient_id: 1, // Félix Kabasele
    medecin_id: 1, // Moïse Kambale (Cardio)
    chambre_id: 1 // Chambre 101
  },
  {
    id: 2,
    date_entree: '2026-06-22T14:30',
    date_sortie: null,
    motif: 'Pneumonie lobaire aiguë moyenne.',
    patient_id: 2, // Sarah Mwamba
    medecin_id: 3, // Patrick Ndombe
    chambre_id: 1 // Chambre 101
  },
  {
    id: 3,
    date_entree: '2026-06-24T08:00',
    date_sortie: null,
    motif: 'Observation post-opératoire (Appendicectomie).',
    patient_id: 3, // Ruth Ngalula
    medecin_id: 5, // Guy Nlandu (Chirurgie)
    chambre_id: 2 // Chambre 102
  },
  {
    id: 4,
    date_entree: '2026-06-15T09:00',
    date_sortie: '2026-06-21T16:00',
    motif: 'Paludisme grave à plasmodium falciparum.',
    patient_id: 4, // David Ilunga
    medecin_id: 3, // Patrick Ndombe
    chambre_id: 3 // Chambre 103 (clôturé)
  }
];

export const initialTraitements: Traitement[] = [
  {
    id: 1,
    description: 'Administration de Nicardipine IV à la seringue électrique, contrôle tensionnel toutes les heures.',
    date_traitement: '2026-06-20T11:30',
    hospitalisation_id: 1
  },
  {
    id: 2,
    description: 'Pose d\'une voie veineuse périphérique, début perfusion Amoxicilline 1g toutes les 8h.',
    date_traitement: '2026-06-22T15:00',
    hospitalisation_id: 2
  },
  {
    id: 3,
    description: 'Changement de pansement chirurgical, plaie propre sans signe d\'infection, administration de Paracétamol 1g.',
    date_traitement: '2026-06-24T12:00',
    hospitalisation_id: 3
  },
  {
    id: 4,
    description: 'Administration d\'Artésunate IV dose de charge à H0.',
    date_traitement: '2026-06-15T10:30',
    hospitalisation_id: 4
  },
  {
    id: 5,
    description: 'Relais antipaludique par voie orale (Coartem), surveillance de la température et de la conscience.',
    date_traitement: '2026-06-17T08:00',
    hospitalisation_id: 4
  }
];
