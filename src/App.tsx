import React, { useState, useMemo, useEffect } from 'react';
import { 
  Users, 
  Activity, 
  UserRound, 
  Bed, 
  ClipboardPlus, 
  Stethoscope, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  LogIn, 
  LogOut, 
  CheckCircle, 
  AlertTriangle, 
  ChevronLeft, 
  ChevronRight, 
  Lock, 
  UserCheck, 
  Info,
  Clock,
  Database,
  RefreshCw,
  UserPlus,
  Terminal,
  Link,
  Key,
  Table,
  FileSpreadsheet,
  Compass,
  ArrowRight,
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Role, Utilisateur, Patient, Medecin, Chambre, Hospitalisation, Traitement } from './types';
import { initialUtilisateurs, initialPatients, initialMedecins, initialChambres, initialHospitalisations, initialTraitements } from './data/mockData';

const getStoredOrInitial = <T,>(key: string, initial: T): T => {
  const stored = localStorage.getItem(key);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return initial;
    }
  }
  return initial;
};

export default function App() {
  // Database States with localStorage persistence
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>(() => 
    getStoredOrInitial('hospit_utilisateurs', initialUtilisateurs)
  );
  const [patients, setPatients] = useState<Patient[]>(() => 
    getStoredOrInitial('hospit_patients', [])
  );
  const [medecins, setMedecins] = useState<Medecin[]>(() => 
    getStoredOrInitial('hospit_medecins', [])
  );
  const [chambres, setChambres] = useState<Chambre[]>(() => 
    getStoredOrInitial('hospit_chambres', [])
  );
  const [hospitalisations, setHospitalisations] = useState<Hospitalisation[]>(() => 
    getStoredOrInitial('hospit_hospitalisations', [])
  );
  const [traitements, setTraitements] = useState<Traitement[]>(() => 
    getStoredOrInitial('hospit_traitements', [])
  );

  // Authentication & Session State
  const [currentUser, setCurrentUser] = useState<Utilisateur | null>(() => {
    const storedUser = localStorage.getItem('hospit_current_user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        // Ensure the stored user exists in active utilisateurs list
        const activeList = getStoredOrInitial('hospit_utilisateurs', initialUtilisateurs);
        const match = activeList.find((u: any) => u.username === parsed.username && u.is_active);
        return match || null;
      } catch (e) {
        return null;
      }
    }
    return null; // Enforce login - Starts logged out by default
  });

  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Registration states
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<Role>('INFIRMIER');
  const [regError, setRegError] = useState('');

  // Tab State: "dashboard" | "patients" | "medecins" | "chambres" | "hospitalisations" | "traitements" | "utilisateurs"
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [chambreDispoFilter, setChambreDispoFilter] = useState('');
  const [hospStatusFilter, setHospStatusFilter] = useState('');

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Notification Toast State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Modal / Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'create' | 'edit' | 'delete'>('create');
  const [targetItem, setTargetItem] = useState<any>(null);

  // Custom Confirmation Modal state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    variant: 'danger' | 'warning' | 'info';
  } | null>(null);

  // SGBD / DBMS Tab States
  const [dbmsActiveTab, setDbmsActiveTab] = useState<'schema' | 'tables' | 'sql'>('schema');
  const [dbmsSelectedTable, setDbmsSelectedTable] = useState<string>('patients');
  const [dbmsSqlQuery, setDbmsSqlQuery] = useState<string>('SELECT * FROM patients WHERE sexe = \'M\'');
  const [dbmsSqlResult, setDbmsSqlResult] = useState<any[] | null>(null);
  const [dbmsSqlError, setDbmsSqlError] = useState<string | null>(null);

  // States for Interactive Visual Schema Designer (phpMyAdmin / Workbench-like)
  const [dbmsSchemaSearch, setDbmsSchemaSearch] = useState<string>('');
  const [dbmsHoveredTable, setDbmsHoveredTable] = useState<string | null>(null);
  const [dbmsSelectedDiagramTable, setDbmsSelectedDiagramTable] = useState<string | null>(null);
  const [dbmsHoveredRelation, setDbmsHoveredRelation] = useState<string | null>(null);

  const handleExecuteSql = (query: string) => {
    const cleanQuery = query.trim().replace(/;+$/, '').replace(/\s+/g, ' ');
    const lowerQuery = cleanQuery.toLowerCase();
    
    if (!lowerQuery.startsWith('select')) {
      setDbmsSqlError("Seuls les énoncés 'SELECT' de lecture sont autorisés dans cette console de simulation SGBD.");
      setDbmsSqlResult(null);
      return;
    }
    
    const tables: Record<string, any[]> = {
      utilisateurs,
      patients,
      medecins,
      chambres,
      hospitalisations,
      traitements
    };

    // Join queries
    if (lowerQuery.includes('join')) {
      if (lowerQuery.includes('patients') && lowerQuery.includes('hospitalisations')) {
        const joined = hospitalisations.map(h => {
          const p = patients.find(pat => pat.id === h.patient_id);
          const c = chambres.find(chm => chm.id === h.chambre_id);
          const m = medecins.find(med => med.id === h.medecin_id);
          return {
            id_hospitalisation: h.id,
            patient: p ? `${p.nom} ${p.prenom}` : 'Inconnu',
            motif: h.motif,
            medecin_referent: m ? `Dr. ${m.nom} ${m.prenom}` : 'Non assigné',
            chambre: c ? `Chambre N°${c.numero_chambre}` : 'Aucune',
            date_entree: h.date_entree,
            statut: h.date_sortie ? `Sortie le ${h.date_sortie}` : 'Actif (Occupé)'
          };
        });
        setDbmsSqlResult(joined);
        setDbmsSqlError(null);
        return;
      }
      if (lowerQuery.includes('traitements') && lowerQuery.includes('hospitalisations')) {
        const joined = traitements.map(t => {
          const h = hospitalisations.find(hosp => hosp.id === t.hospitalisation_id);
          const p = h ? patients.find(pat => pat.id === h.patient_id) : null;
          return {
            id_traitement: t.id,
            description_traitement: t.description,
            date_administration: t.date_traitement,
            patient: p ? `${p.nom} ${p.prenom}` : 'Inconnu'
          };
        });
        setDbmsSqlResult(joined);
        setDbmsSqlError(null);
        return;
      }
    }

    const selectMatch = cleanQuery.match(/select\s+(.*?)\s+from\s+(\w+)(?:\s+where\s+(.*?))?$/i);
    if (!selectMatch) {
      setDbmsSqlError("Syntaxe SQL non supportée. Format attendu : 'SELECT * FROM patients', ou 'SELECT * FROM chambres WHERE capacite = 2'");
      setDbmsSqlResult(null);
      return;
    }

    const fieldsPart = selectMatch[1].trim();
    const tableName = selectMatch[2].trim().toLowerCase();
    const wherePart = selectMatch[3] ? selectMatch[3].trim() : null;

    if (!tables[tableName]) {
      setDbmsSqlError(`La table '${tableName}' n'existe pas dans le dictionnaire du SGBD.`);
      setDbmsSqlResult(null);
      return;
    }

    let rows = [...tables[tableName]];

    if (wherePart) {
      const whereMatch = wherePart.match(/(\w+)\s*(=|like)\s*(.+)$/i);
      if (whereMatch) {
        const field = whereMatch[1].trim().toLowerCase();
        const op = whereMatch[2].trim().toLowerCase();
        let val = whereMatch[3].trim().replace(/^['"]|['"]$/g, '');

        rows = rows.filter(row => {
          const rowVal = String(row[field as keyof typeof row] ?? '').toLowerCase();
          if (op === '=') {
            return rowVal === val.toLowerCase();
          } else if (op === 'like') {
            const cleanVal = val.replace(/%/g, '');
            return rowVal.includes(cleanVal.toLowerCase());
          }
          return false;
        });
      } else {
        setDbmsSqlError("Syntaxe clause WHERE non supportée. Utilisez: 'champ = valeur' ou 'champ LIKE %valeur%'");
        setDbmsSqlResult(null);
        return;
      }
    }

    if (fieldsPart !== '*') {
      const fields = fieldsPart.split(',').map(f => f.trim());
      rows = rows.map(row => {
        const proj: Record<string, any> = {};
        fields.forEach(f => {
          if (f in row) {
            proj[f] = row[f as keyof typeof row];
          } else {
            proj[f] = null;
          }
        });
        return proj;
      });
    }

    setDbmsSqlResult(rows);
    setDbmsSqlError(null);
  };

  // Synchronize collections to localStorage
  useEffect(() => {
    localStorage.setItem('hospit_utilisateurs', JSON.stringify(utilisateurs));
  }, [utilisateurs]);

  useEffect(() => {
    localStorage.setItem('hospit_patients', JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem('hospit_medecins', JSON.stringify(medecins));
  }, [medecins]);

  useEffect(() => {
    localStorage.setItem('hospit_chambres', JSON.stringify(chambres));
  }, [chambres]);

  useEffect(() => {
    localStorage.setItem('hospit_hospitalisations', JSON.stringify(hospitalisations));
  }, [hospitalisations]);

  useEffect(() => {
    localStorage.setItem('hospit_traitements', JSON.stringify(traitements));
  }, [traitements]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('hospit_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('hospit_current_user');
    }
  }, [currentUser]);

  // Trigger Toast (Simulating notifications)
  const triggerToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Simulated Login Handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername) {
      setLoginError("Veuillez saisir un nom d'utilisateur.");
      return;
    }

    const foundUser = utilisateurs.find(u => u.username === loginUsername && u.is_active);
    if (foundUser) {
      if (foundUser.password && foundUser.password !== loginPassword) {
        setLoginError("Mot de passe incorrect.");
        return;
      }
      setCurrentUser(foundUser);
      setLoginError('');
      setLoginUsername('');
      setLoginPassword('');
      triggerToast(`Ravi de vous revoir, ${foundUser.first_name || foundUser.username} !`, 'success');
      setActiveTab('dashboard');
    } else {
      setLoginError("Nom d'utilisateur incorrect ou compte désactivé. Essayez de créer un compte ou utilisez 'admin_marc'.");
    }
  };

  // Quick Login for Demo Roles
  const handleQuickLogin = (username: string) => {
    const foundUser = utilisateurs.find(u => u.username === username && u.is_active);
    if (foundUser) {
      setCurrentUser(foundUser);
      setLoginError('');
      setLoginUsername('');
      setLoginPassword('');
      triggerToast(`Ravi de vous revoir, ${foundUser.first_name || foundUser.username} (Connexion Rapide) !`, 'success');
      setActiveTab('dashboard');
    }
  };

  // Registration Handler
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername || !regFirstName || !regLastName || !regEmail || !regPassword) {
      setRegError("Veuillez remplir tous les champs obligatoires (*).");
      return;
    }

    const usernameExists = utilisateurs.some(u => u.username.toLowerCase() === regUsername.trim().toLowerCase());
    if (usernameExists) {
      setRegError("Ce nom d'utilisateur est déjà pris. Veuillez en choisir un autre.");
      return;
    }

    const newUser: Utilisateur = {
      id: utilisateurs.length > 0 ? Math.max(...utilisateurs.map(u => u.id)) + 1 : 1,
      username: regUsername.trim(),
      email: regEmail.trim(),
      first_name: regFirstName.trim(),
      last_name: regLastName.trim(),
      role: regRole,
      is_active: true,
      password: regPassword
    };

    setUtilisateurs(prev => [...prev, newUser]);
    
    // Clear clinical data to start with a fresh blank system upon registration
    setPatients([]);
    setMedecins([]);
    setChambres([]);
    setHospitalisations([]);
    setTraitements([]);
    localStorage.removeItem('hospit_patients');
    localStorage.removeItem('hospit_medecins');
    localStorage.removeItem('hospit_chambres');
    localStorage.removeItem('hospit_hospitalisations');
    localStorage.removeItem('hospit_traitements');

    setRegError('');
    setRegUsername('');
    setRegPassword('');
    setRegFirstName('');
    setRegLastName('');
    setRegEmail('');
    setRegRole('INFIRMIER');
    setIsRegisterMode(false);
    triggerToast("Votre compte HospitCare a été créé avec succès ! Connectez-vous.", "success");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    triggerToast("Vous avez été déconnecté avec succès.", "info");
  };

  // Helper: check capacity of a room
  const getRoomActiveHospCount = (roomId: number) => {
    return hospitalisations.filter(h => h.chambre_id === roomId && h.date_sortie === null).length;
  };

  const isRoomFull = (roomId: number, excludeHospId?: number) => {
    const room = chambres.find(c => c.id === roomId);
    if (!room) return false;
    let activeHosp = hospitalisations.filter(h => h.chambre_id === roomId && h.date_sortie === null);
    if (excludeHospId) {
      activeHosp = activeHosp.filter(h => h.id !== excludeHospId);
    }
    return activeHosp.length >= room.capacite;
  };

  const hasActiveHospitalisation = (patientId: number, excludeHospId?: number) => {
    let active = hospitalisations.filter(h => h.patient_id === patientId && h.date_sortie === null);
    if (excludeHospId) {
      active = active.filter(h => h.id !== excludeHospId);
    }
    return active.length > 0;
  };

  // ---------------------------------------------------------
  // DYNAMIC CALCULATIONS (React-driven state computations)
  // ---------------------------------------------------------

  // 1. Total Patients
  const statsTotalPatients = useMemo(() => patients.length, [patients]);

  // 2. Active Hospitalisations
  const statsActiveHospitalisations = useMemo(() => {
    return hospitalisations.filter(h => h.date_sortie === null).length;
  }, [hospitalisations]);

  // 3. Active Medecins
  const statsActiveMedecins = useMemo(() => {
    const activeDocIds = new Set(
      hospitalisations
        .filter(h => h.date_sortie === null)
        .map(h => h.medecin_id)
    );
    return activeDocIds.size;
  }, [hospitalisations]);

  // 4. Chambres Occupées (au moins 1 lit occupé) et Chambres Disponibles (lits occupés < capacité)
  const statsChambres = useMemo(() => {
    let occupesCount = 0;
    let dispoCount = 0;

    chambres.forEach(chambre => {
      const activeBeds = getRoomActiveHospCount(chambre.id);
      if (activeBeds > 0) {
        occupesCount++;
      }
      if (activeBeds < chambre.capacite) {
        dispoCount++;
      }
    });

    return { occupes: occupesCount, disponibles: dispoCount };
  }, [chambres, hospitalisations]);

  // Last 5 admissions (Dernières admissions)
  const statsLastAdmissions = useMemo(() => {
    const sorted = [...hospitalisations].sort((a, b) => new Date(b.date_entree).getTime() - new Date(a.date_entree).getTime());
    return sorted.slice(0, 5);
  }, [hospitalisations]);

  // ---------------------------------------------------------
  // FILTERING, SEARCHING & PAGINATION FOR EACH COLLECTION
  // ---------------------------------------------------------

  // Patients Filter & Search
  const filteredPatients = useMemo(() => {
    let result = [...patients];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        p => p.nom.toLowerCase().includes(q) ||
             p.postnom.toLowerCase().includes(q) ||
             p.prenom.toLowerCase().includes(q) ||
             p.telephone.includes(q)
      );
    }
    if (genderFilter) {
      result = result.filter(p => p.sexe === genderFilter);
    }
    return result;
  }, [patients, searchQuery, genderFilter]);

  // Doctors Filter & Search
  const filteredMedecins = useMemo(() => {
    let result = [...medecins];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        m => m.nom.toLowerCase().includes(q) ||
             m.postnom.toLowerCase().includes(q) ||
             m.prenom.toLowerCase().includes(q) ||
             m.specialite.toLowerCase().includes(q) ||
             m.telephone.includes(q)
      );
    }
    return result;
  }, [medecins, searchQuery]);

  // Rooms Filter & Search
  const filteredChambres = useMemo(() => {
    let result = [...chambres];
    if (searchQuery) {
      result = result.filter(c => c.numero_chambre.includes(searchQuery));
    }
    if (chambreDispoFilter) {
      result = result.filter(c => {
        const active = getRoomActiveHospCount(c.id);
        if (chambreDispoFilter === 'disponible') {
          return active < c.capacite;
        } else if (chambreDispoFilter === 'pleine') {
          return active >= c.capacite;
        }
        return true;
      });
    }
    return result;
  }, [chambres, hospitalisations, searchQuery, chambreDispoFilter]);

  // Hospitalisations Filter & Search
  const filteredHospitalisations = useMemo(() => {
    let result = [...hospitalisations].sort((a, b) => new Date(b.date_entree).getTime() - new Date(a.date_entree).getTime());
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(h => {
        const patient = patients.find(p => p.id === h.patient_id);
        const medecin = medecins.find(m => m.id === h.medecin_id);
        const chambre = chambres.find(c => c.id === h.chambre_id);
        return (
          patient?.nom.toLowerCase().includes(q) ||
          patient?.prenom.toLowerCase().includes(q) ||
          medecin?.nom.toLowerCase().includes(q) ||
          chambre?.numero_chambre.includes(q) ||
          h.motif.toLowerCase().includes(q)
        );
      });
    }
    if (hospStatusFilter) {
      result = result.filter(h => {
        if (hospStatusFilter === 'active') return h.date_sortie === null;
        if (hospStatusFilter === 'terminee') return h.date_sortie !== null;
        return true;
      });
    }
    return result;
  }, [hospitalisations, patients, medecins, chambres, searchQuery, hospStatusFilter]);

  // Traitements Filter & Search
  const filteredTraitements = useMemo(() => {
    let result = [...traitements].sort((a, b) => new Date(b.date_traitement).getTime() - new Date(a.date_traitement).getTime());
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t => {
        const hosp = hospitalisations.find(h => h.id === t.hospitalisation_id);
        const patient = hosp ? patients.find(p => p.id === hosp.patient_id) : null;
        return (
          t.description.toLowerCase().includes(q) ||
          patient?.nom.toLowerCase().includes(q) ||
          patient?.prenom.toLowerCase().includes(q)
        );
      });
    }
    return result;
  }, [traitements, hospitalisations, patients, searchQuery]);

  const filteredUtilisateurs = useMemo(() => {
    let result = [...utilisateurs];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        u => (u.username || '').toLowerCase().includes(q) ||
             (u.email || '').toLowerCase().includes(q) ||
             (u.first_name || '').toLowerCase().includes(q) ||
             (u.last_name || '').toLowerCase().includes(q)
      );
    }
    return result;
  }, [utilisateurs, searchQuery]);

  // Get current paginated list based on active tab
  const paginatedData = useMemo(() => {
    let activeList: any[] = [];
    if (activeTab === 'patients') activeList = filteredPatients;
    else if (activeTab === 'medecins') activeList = filteredMedecins;
    else if (activeTab === 'chambres') activeList = filteredChambres;
    else if (activeTab === 'hospitalisations') activeList = filteredHospitalisations;
    else if (activeTab === 'traitements') activeList = filteredTraitements;
    else if (activeTab === 'utilisateurs') activeList = filteredUtilisateurs;

    const startIndex = (currentPage - 1) * itemsPerPage;
    return activeList.slice(startIndex, startIndex + itemsPerPage);
  }, [activeTab, currentPage, filteredPatients, filteredMedecins, filteredChambres, filteredHospitalisations, filteredTraitements, filteredUtilisateurs]);

  const totalPages = useMemo(() => {
    let activeListLength = 0;
    if (activeTab === 'patients') activeListLength = filteredPatients.length;
    else if (activeTab === 'medecins') activeListLength = filteredMedecins.length;
    else if (activeTab === 'chambres') activeListLength = filteredChambres.length;
    else if (activeTab === 'hospitalisations') activeListLength = filteredHospitalisations.length;
    else if (activeTab === 'traitements') activeListLength = filteredTraitements.length;
    else if (activeTab === 'utilisateurs') activeListLength = filteredUtilisateurs.length;

    return Math.max(1, Math.ceil(activeListLength / itemsPerPage));
  }, [activeTab, filteredPatients, filteredMedecins, filteredChambres, filteredHospitalisations, filteredTraitements, filteredUtilisateurs]);

  // Change active tab safely resetting search & page
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setSearchQuery('');
    setGenderFilter('');
    setChambreDispoFilter('');
    setHospStatusFilter('');
    setCurrentPage(1);
  };

  // ---------------------------------------------------------
  // FORM / MUTATION ACTIONS
  // ---------------------------------------------------------
  const openModal = (type: 'create' | 'edit' | 'delete', item?: any) => {
    if (!currentUser) {
      triggerToast("Veuillez vous connecter.", "error");
      return;
    }

    if (activeTab === 'utilisateurs' && currentUser.role !== 'ADMIN') {
      triggerToast("Accès restreint. Seuls les Administrateurs peuvent gérer le personnel.", "error");
      return;
    }

    if (type === 'delete' && currentUser.role !== 'ADMIN') {
      triggerToast("Action interdite : Seul l'administrateur peut supprimer des données.", "error");
      return;
    }

    if (activeTab === 'medecins' && type !== 'delete' && currentUser.role !== 'ADMIN') {
      triggerToast("Gestion des médecins restreinte à l'ADMIN.", "error");
      return;
    }

    if (activeTab === 'chambres' && type !== 'delete' && currentUser.role !== 'ADMIN') {
      triggerToast("Gestion des chambres restreinte à l'ADMIN.", "error");
      return;
    }

    setModalType(type);
    setTargetItem(item || getEmptyFormObj());
    setIsModalOpen(true);
  };

  const getEmptyFormObj = () => {
    if (activeTab === 'patients') {
      return { nom: '', postnom: '', prenom: '', sexe: 'M', date_naissance: '', adresse: '', telephone: '' };
    }
    if (activeTab === 'medecins') {
      return { nom: '', postnom: '', prenom: '', specialite: '', telephone: '' };
    }
    if (activeTab === 'chambres') {
      return { numero_chambre: '', capacite: 2 };
    }
    if (activeTab === 'hospitalisations') {
      return { patient_id: '', medecin_id: '', chambre_id: '', date_entree: new Date().toISOString().slice(0, 16), date_sortie: '', motif: '' };
    }
    if (activeTab === 'traitements') {
      return { description: '', date_traitement: new Date().toISOString().slice(0, 16), hospitalisation_id: '' };
    }
    if (activeTab === 'utilisateurs') {
      return { username: '', email: '', first_name: '', last_name: '', role: 'INFIRMIER', is_active: true };
    }
    return {};
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (modalType === 'delete') {
      executeDelete();
      return;
    }

    if (activeTab === 'patients') {
      if (modalType === 'create') {
        const newPat: Patient = {
          id: patients.length ? Math.max(...patients.map(p => p.id)) + 1 : 1,
          ...targetItem
        };
        setPatients([...patients, newPat]);
        triggerToast("Le patient a été enregistré avec succès.", "success");
      } else {
        setPatients(patients.map(p => p.id === targetItem.id ? targetItem : p));
        triggerToast("Les informations du patient ont été mises à jour.", "success");
      }
    } 
    else if (activeTab === 'medecins') {
      if (modalType === 'create') {
        const newMed: Medecin = {
          id: medecins.length ? Math.max(...medecins.map(m => m.id)) + 1 : 1,
          ...targetItem
        };
        setMedecins([...medecins, newMed]);
        triggerToast("Le médecin a été enregistré avec succès.", "success");
      } else {
        setMedecins(medecins.map(m => m.id === targetItem.id ? targetItem : m));
        triggerToast("Les données du médecin ont été mises à jour.", "success");
      }
    }
    else if (activeTab === 'chambres') {
      if (modalType === 'create') {
        const newCh: Chambre = {
          id: chambres.length ? Math.max(...chambres.map(c => c.id)) + 1 : 1,
          numero_chambre: targetItem.numero_chambre,
          capacite: Number(targetItem.capacite)
        };
        setChambres([...chambres, newCh]);
        triggerToast("La chambre a été ajoutée avec succès.", "success");
      } else {
        const updated = { ...targetItem, capacite: Number(targetItem.capacite) };
        setChambres(chambres.map(c => c.id === targetItem.id ? updated : c));
        triggerToast("La chambre a été modifiée.", "success");
      }
    }
    else if (activeTab === 'hospitalisations') {
      const pId = Number(targetItem.patient_id);
      const mId = Number(targetItem.medecin_id);
      const cId = Number(targetItem.chambre_id);
      const isClosed = targetItem.date_sortie !== '' && targetItem.date_sortie !== null;

      if (!pId || !mId || !cId) {
        triggerToast("Veuillez remplir tous les champs obligatoires.", "error");
        return;
      }

      if (!isClosed && isRoomFull(cId, modalType === 'edit' ? targetItem.id : undefined)) {
        const roomNum = chambres.find(c => c.id === cId)?.numero_chambre;
        const cap = chambres.find(c => c.id === cId)?.capacite;
        triggerToast(`Erreur d'admission : La chambre N°${roomNum} a atteint sa capacité maximale de ${cap} lits.`, "error");
        return;
      }

      if (!isClosed && hasActiveHospitalisation(pId, modalType === 'edit' ? targetItem.id : undefined)) {
        const pName = patients.find(p => p.id === pId);
        triggerToast(`Erreur d'admission : Le patient ${pName?.nom} ${pName?.prenom} a déjà une hospitalisation active en cours.`, "error");
        return;
      }

      if (isClosed && new Date(targetItem.date_sortie) < new Date(targetItem.date_entree)) {
        triggerToast("Erreur de cohérence : La date de sortie ne peut pas être antérieure à la date d'entrée.", "error");
        return;
      }

      const cleanHosp: Hospitalisation = {
        id: modalType === 'create' ? (hospitalisations.length ? Math.max(...hospitalisations.map(h => h.id)) + 1 : 1) : targetItem.id,
        date_entree: targetItem.date_entree,
        date_sortie: targetItem.date_sortie || null,
        motif: targetItem.motif,
        patient_id: pId,
        medecin_id: mId,
        chambre_id: cId
      };

      if (modalType === 'create') {
        setHospitalisations([...hospitalisations, cleanHosp]);
        triggerToast("Le patient a été admis à l'hôpital.", "success");
      } else {
        setHospitalisations(hospitalisations.map(h => h.id === targetItem.id ? cleanHosp : h));
        triggerToast("L'hospitalisation a été mise à jour.", "success");
      }
    }
    else if (activeTab === 'traitements') {
      const hId = Number(targetItem.hospitalisation_id);
      if (!hId) {
        triggerToast("Veuillez sélectionner une hospitalisation active.", "error");
        return;
      }

      if (modalType === 'create') {
        const newT: Traitement = {
          id: traitements.length ? Math.max(...traitements.map(t => t.id)) + 1 : 1,
          description: targetItem.description,
          date_traitement: targetItem.date_traitement,
          hospitalisation_id: hId
        };
        setTraitements([...traitements, newT]);
        triggerToast("Le traitement a été administré et enregistré.", "success");
      } else {
        setTraitements(traitements.map(t => t.id === targetItem.id ? { ...targetItem, hospitalisation_id: hId } : t));
        triggerToast("Le traitement a été modifié.", "success");
      }
    }
    else if (activeTab === 'utilisateurs') {
      if (modalType === 'create') {
        const newU: Utilisateur = {
          id: utilisateurs.length ? Math.max(...utilisateurs.map(u => u.id)) + 1 : 1,
          ...targetItem
        };
        setUtilisateurs([...utilisateurs, newU]);
        triggerToast(`Le compte utilisateur ${targetItem.username} a été créé.`, "success");
      } else {
        setUtilisateurs(utilisateurs.map(u => u.id === targetItem.id ? targetItem : u));
        triggerToast("Le compte utilisateur a été mis à jour.", "success");
      }
    }

    setIsModalOpen(false);
  };

  const executeDelete = () => {
    if (activeTab === 'patients') {
      setPatients(patients.filter(p => p.id !== targetItem.id));
      triggerToast("Le patient a été supprimé du système.", "success");
    }
    else if (activeTab === 'medecins') {
      setMedecins(medecins.filter(m => m.id !== targetItem.id));
      triggerToast("Le médecin a été supprimé de la base de données.", "success");
    }
    else if (activeTab === 'chambres') {
      const hasActive = hospitalisations.some(h => h.chambre_id === targetItem.id && h.date_sortie === null);
      if (hasActive) {
        triggerToast(`Impossible de supprimer la Chambre N°${targetItem.numero_chambre} car elle contient actuellement des patients.`, "error");
        setIsModalOpen(false);
        return;
      }
      setChambres(chambres.filter(c => c.id !== targetItem.id));
      triggerToast("La chambre a été supprimée.", "success");
    }
    else if (activeTab === 'hospitalisations') {
      setHospitalisations(hospitalisations.filter(h => h.id !== targetItem.id));
      triggerToast("L'admission a été supprimée des archives.", "success");
    }
    else if (activeTab === 'traitements') {
      setTraitements(traitements.filter(t => t.id !== targetItem.id));
      triggerToast("Le traitement a été supprimé des archives médicales.", "success");
    }
    else if (activeTab === 'utilisateurs') {
      if (targetItem.id === currentUser?.id) {
        triggerToast("Vous ne pouvez pas supprimer votre propre compte !", "error");
        setIsModalOpen(false);
        return;
      }
      setUtilisateurs(utilisateurs.filter(u => u.id !== targetItem.id));
      triggerToast("L'utilisateur a été définitivement supprimé.", "success");
    }
    setIsModalOpen(false);
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      {/* Messages toast container */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-5 left-1/2 transform -translate-x-1/2 z-50 pointer-events-none"
            id="hospit-message-toast"
          >
            <div className={`flex items-center gap-2 px-6 py-3.5 rounded-xl shadow-lg border text-sm font-semibold ${
              toast.type === 'success' 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 shadow-emerald-100/40' 
                : toast.type === 'error'
                ? 'bg-rose-50 text-rose-800 border-rose-200 shadow-rose-100/40'
                : 'bg-blue-50 text-blue-800 border-blue-200 shadow-blue-100/40'
            }`}>
              {toast.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
              <span>{toast.message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RENDER LOGIN / REGISTER SCREEN IF DISCONNECTED */}
      {!currentUser ? (
        <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 w-full max-w-md my-8">
            
            {isRegisterMode ? (
              // REGISTER FORM
              <div>
                <div className="text-center mb-8">
                  <div className="bg-blue-50 text-blue-600 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <UserPlus className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">Créer un Compte</h2>
                  <p className="text-xs text-slate-500 mt-1">Rejoindre le personnel clinique de HospitCare</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Prénom *
                      </label>
                      <input
                        type="text"
                        value={regFirstName}
                        onChange={(e) => setRegFirstName(e.target.value)}
                        placeholder="Ex: Marc"
                        required
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Nom *
                      </label>
                      <input
                        type="text"
                        value={regLastName}
                        onChange={(e) => setRegLastName(e.target.value)}
                        placeholder="Ex: Dubois"
                        required
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Nom d'utilisateur *
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                        <UserRound className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        placeholder="Identifiant de connexion"
                        required
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Adresse E-mail *
                    </label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="Ex: marc.dubois@hospitcare.fr"
                      required
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Mot de passe *
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                        <Lock className="w-4 h-4" />
                      </span>
                      <input
                        type="password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Rôle professionnel *
                    </label>
                    <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as Role)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white text-xs font-semibold text-slate-700"
                    >
                      <option value="INFIRMIER">Infirmier / Personnel de Soins</option>
                      <option value="ADMIN">Administrateur Clinique</option>
                    </select>
                  </div>

                  {regError && (
                    <div className="text-rose-600 text-xs font-medium bg-rose-50 p-3 rounded-xl border border-rose-100 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{regError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow-md shadow-blue-100 transition duration-150 flex items-center justify-center gap-2 text-xs"
                  >
                    <UserPlus className="w-4 h-4" />
                    Créer mon compte
                  </button>
                </form>

                <div className="mt-6 pt-4 border-t border-slate-100 text-center">
                  <p className="text-xs text-slate-500">
                    Déjà inscrit ?{" "}
                    <button
                      onClick={() => {
                        setIsRegisterMode(false);
                        setRegError('');
                      }}
                      className="text-blue-600 hover:underline font-semibold"
                    >
                      Se connecter
                    </button>
                  </p>
                </div>
              </div>
            ) : (
              // LOGIN FORM
              <div>
                <div className="text-center mb-8">
                  <div className="bg-blue-50 text-blue-600 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">Connexion Hospitalière</h2>
                  <p className="text-xs text-slate-500 mt-1">Authentification sécurisée HospitCare v2.1</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Nom d'utilisateur
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                        <UserRound className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        value={loginUsername}
                        onChange={(e) => setLoginUsername(e.target.value)}
                        placeholder="Ex: admin_marc ou votre identifiant"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Mot de passe
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                        <Lock className="w-4 h-4" />
                      </span>
                      <input
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white text-xs font-semibold"
                      />
                    </div>
                  </div>

                  {loginError && (
                    <div className="text-rose-600 text-xs font-medium bg-rose-50 p-3 rounded-xl border border-rose-100 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow-md shadow-blue-100 transition duration-150 flex items-center justify-center gap-2 text-xs"
                  >
                    <LogIn className="w-4 h-4" />
                    Se connecter
                  </button>
                </form>

                <div className="mt-4 text-center">
                  <p className="text-xs text-slate-500">
                    Nouveau membre du personnel ?{" "}
                    <button
                      onClick={() => {
                        setIsRegisterMode(true);
                        setLoginError('');
                      }}
                      className="text-blue-600 hover:underline font-semibold"
                    >
                      Créer un compte
                    </button>
                  </p>
                </div>

                {/* QUICK CONNECT OPTIONS */}
                <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block text-center">
                    Rôles de Démonstration (Connexion Rapide)
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={() => handleQuickLogin('admin_marc')}
                      className="p-2.5 rounded-xl border border-blue-100 hover:border-blue-300 bg-blue-50/50 hover:bg-blue-50 transition text-left flex flex-col justify-between h-20"
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-[9px] font-extrabold text-blue-800 bg-blue-100 px-1.5 py-0.5 rounded">ADMIN</span>
                        <UserCheck className="w-3.5 h-3.5 text-blue-500" />
                      </div>
                      <div className="mt-2">
                        <div className="text-[11px] font-bold text-slate-800 leading-tight">Marc Dubois</div>
                        <div className="text-[9px] text-slate-500 font-mono">@admin_marc</div>
                      </div>
                    </button>

                    <button
                      onClick={() => handleQuickLogin('inf_lucie')}
                      className="p-2.5 rounded-xl border border-slate-100 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-50 transition text-left flex flex-col justify-between h-20"
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-[9px] font-extrabold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">INFIRMIER</span>
                        <UserRound className="w-3.5 h-3.5 text-emerald-500" />
                      </div>
                      <div className="mt-2">
                        <div className="text-[11px] font-bold text-slate-800 leading-tight">Lucie Mbemba</div>
                        <div className="text-[9px] text-slate-500 font-mono">@inf_lucie</div>
                      </div>
                    </button>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5 text-[10px] text-slate-500 leading-relaxed text-center">
                    💡 Connectez-vous en tant qu'<strong>ADMIN</strong> (Marc Dubois) pour débloquer l'onglet complet de la <strong>Base de données</strong>.
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      ) : (
        /* FULL-SCREEN WORKSPACE */
        <React.Fragment>
          {/* LEFT SIDEBAR (DARK THEME) */}
          <aside className="w-64 bg-slate-900 text-white flex flex-col shrink-0 justify-between h-full border-r border-slate-950 shadow-xl" id="sidebar-navigation">
            <div className="flex-1 flex flex-col min-h-0">
              {/* Brand Logo Header */}
              <div className="p-6 border-b border-slate-800 flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center shadow-md">
                  <span className="font-extrabold text-white text-base">H</span>
                </div>
                <div>
                  <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                    HospitCare <span className="text-[10px] font-medium text-slate-400">v2.1</span>
                  </h1>
                  <p className="text-[9px] text-blue-400 font-semibold tracking-tight uppercase">Console Clinique</p>
                </div>
              </div>

              {/* Sidebar Scrollable Nav */}
              <nav className="flex-1 py-6 overflow-y-auto space-y-1 select-none">
                <div className="px-6 mb-3 text-[10px] uppercase tracking-widest text-slate-500 font-bold">Principal</div>
                
                <button
                  onClick={() => handleTabChange('dashboard')}
                  className={`w-full flex items-center gap-3 px-6 py-3 transition-colors text-xs font-semibold text-left ${
                    activeTab === 'dashboard' 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Activity className="w-4 h-4 shrink-0" />
                  Tableau de bord
                </button>

                <button
                  onClick={() => handleTabChange('patients')}
                  className={`w-full flex items-center justify-between px-6 py-3 transition-colors text-xs font-semibold text-left ${
                    activeTab === 'patients' 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <UserRound className="w-4 h-4 shrink-0" />
                    Patients
                  </div>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    activeTab === 'patients' ? 'bg-blue-700 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {patients.length}
                  </span>
                </button>

                <button
                  onClick={() => handleTabChange('medecins')}
                  className={`w-full flex items-center justify-between px-6 py-3 transition-colors text-xs font-semibold text-left ${
                    activeTab === 'medecins' 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Stethoscope className="w-4 h-4 shrink-0" />
                    Médecins
                  </div>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    activeTab === 'medecins' ? 'bg-blue-700 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {medecins.length}
                  </span>
                </button>

                <button
                  onClick={() => handleTabChange('chambres')}
                  className={`w-full flex items-center justify-between px-6 py-3 transition-colors text-xs font-semibold text-left ${
                    activeTab === 'chambres' 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Bed className="w-4 h-4 shrink-0" />
                    Chambres
                  </div>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    activeTab === 'chambres' ? 'bg-blue-700 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {chambres.length}
                  </span>
                </button>

                <div className="px-6 mt-6 mb-3 text-[10px] uppercase tracking-widest text-slate-500 font-bold">Médical</div>

                <button
                  onClick={() => handleTabChange('hospitalisations')}
                  className={`w-full flex items-center justify-between px-6 py-3 transition-colors text-xs font-semibold text-left ${
                    activeTab === 'hospitalisations' 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ClipboardPlus className="w-4 h-4 shrink-0" />
                    Hospitalisations
                  </div>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                    activeTab === 'hospitalisations' ? 'bg-blue-700 text-white' : 'bg-emerald-500/20 text-emerald-400'
                  }`}>
                    {hospitalisations.filter(h => !h.date_sortie).length}
                  </span>
                </button>

                <button
                  onClick={() => handleTabChange('traitements')}
                  className={`w-full flex items-center justify-between px-6 py-3 transition-colors text-xs font-semibold text-left ${
                    activeTab === 'traitements' 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Activity className="w-4 h-4 shrink-0" />
                    Traitements
                  </div>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    activeTab === 'traitements' ? 'bg-blue-700 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {traitements.length}
                  </span>
                </button>

                <div className="px-6 mt-6 mb-3 text-[10px] uppercase tracking-widest text-slate-500 font-bold">Sécurité & Technique</div>

                <button
                  onClick={() => {
                    if (currentUser.role === 'ADMIN') handleTabChange('utilisateurs');
                    else triggerToast("Accès restreint. Seuls les Administrateurs peuvent gérer le personnel.", "error");
                  }}
                  className={`w-full flex items-center justify-between px-6 py-3 transition-colors text-xs font-semibold text-left ${
                    currentUser.role !== 'ADMIN' ? 'opacity-40 cursor-not-allowed' : ''
                  } ${
                    activeTab === 'utilisateurs' 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4 shrink-0" />
                    Personnel
                  </div>
                  {currentUser.role !== 'ADMIN' ? <Lock className="w-3 h-3 text-slate-500" /> : (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400">
                      {utilisateurs.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    if (currentUser.role === 'ADMIN') handleTabChange('database');
                    else triggerToast("Accès restreint. Seuls les Administrateurs peuvent gérer la base de données.", "error");
                  }}
                  className={`w-full flex items-center justify-between px-6 py-3 transition-colors text-xs font-semibold text-left ${
                    currentUser.role !== 'ADMIN' ? 'opacity-40 cursor-not-allowed' : ''
                  } ${
                    activeTab === 'database' 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Database className="w-4 h-4 shrink-0" />
                    Base de données
                  </div>
                  {currentUser.role !== 'ADMIN' ? <Lock className="w-3 h-3 text-slate-500" /> : (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400">
                      Gérer
                    </span>
                  )}
                </button>
              </nav>
            </div>

            {/* Profile Bar at the bottom of the Left Sidebar */}
            <div className="p-4 bg-slate-950 border-t border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-blue-900 border border-blue-400 flex items-center justify-center text-[10px] font-extrabold text-white uppercase shrink-0">
                    {(currentUser?.first_name || '').slice(0, 1)}{(currentUser?.last_name || '').slice(0, 1)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white truncate">{currentUser?.first_name || ''} {currentUser?.last_name || ''}</div>
                    <div className="text-[9px] text-blue-400 uppercase tracking-widest font-semibold truncate">
                      {currentUser.role === 'ADMIN' ? 'ADMINISTRATEUR' : 'INFIRMIER'}
                    </div>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="text-slate-400 hover:text-rose-400 p-1.5 hover:bg-slate-900 rounded-lg transition-colors shrink-0"
                  title="Déconnexion"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </aside>

          {/* MAIN CONTAINER (RIGHT AREA) */}
          <main className="flex-1 flex flex-col bg-slate-50 text-slate-900 overflow-hidden h-full">
            
            {/* TOP HEADER */}
            <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 shadow-xs">
              
              {/* Dynamic Table Search Integration */}
              <div className="flex items-center gap-4 flex-1">
                {['patients', 'medecins', 'chambres', 'hospitalisations', 'traitements', 'utilisateurs'].includes(activeTab) ? (
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Rechercher dans les dossiers..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-96 pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                    />
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  </div>
                ) : (
                  <div className="text-xs text-slate-400 font-medium">
                    HospitCare Sandbox Console
                  </div>
                )}
              </div>

              {/* Role Quick Toggle */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200 shrink-0">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tight px-2">Rôle :</span>
                  <button
                    onClick={() => {
                      const admin = utilisateurs.find(u => u.role === 'ADMIN');
                      if (admin) {
                        setCurrentUser(admin);
                        triggerToast(`Rôle changé : Connecté en tant que ${admin.first_name || admin.username} (ADMIN)`, 'info');
                      } else {
                        triggerToast("Aucun compte Administrateur n'a été trouvé.", "error");
                      }
                    }}
                    className={`text-[10px] px-2.5 py-1 rounded-md font-bold uppercase tracking-tight transition-all ${
                      currentUser?.role === 'ADMIN' 
                        ? 'bg-white text-blue-700 shadow-xs border border-slate-200/50' 
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Admin
                  </button>
                  <button
                    onClick={() => {
                      const nurse = utilisateurs.find(u => u.role === 'INFIRMIER');
                      if (nurse) {
                        setCurrentUser(nurse);
                        triggerToast(`Rôle changé : Connecté en tant que ${nurse.first_name || nurse.username} (INFIRMIER)`, 'info');
                      } else {
                        triggerToast("Aucun compte Infirmier n'a été trouvé.", "error");
                      }
                    }}
                    className={`text-[10px] px-2.5 py-1 rounded-md font-bold uppercase tracking-tight transition-all ${
                      currentUser?.role === 'INFIRMIER' 
                        ? 'bg-white text-blue-700 shadow-xs border border-slate-200/50' 
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Infirmier
                  </button>
                </div>

                {/* Main Action Trigger */}
                {activeTab === 'hospitalisations' && (
                  <button 
                    onClick={() => openModal('create')}
                    className="flex items-center gap-1.5 bg-blue-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Admission
                  </button>
                )}
                {activeTab === 'patients' && (
                  <button 
                    onClick={() => openModal('create')}
                    className="flex items-center gap-1.5 bg-blue-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Nouveau Patient
                  </button>
                )}
                {activeTab === 'medecins' && (
                  <button 
                    onClick={() => openModal('create')}
                    className="flex items-center gap-1.5 bg-blue-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter un Médecin
                  </button>
                )}
                {activeTab === 'chambres' && (
                  <button 
                    onClick={() => openModal('create')}
                    className="flex items-center gap-1.5 bg-blue-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter une Chambre
                  </button>
                )}
                {activeTab === 'utilisateurs' && (
                  <button 
                    onClick={() => openModal('create')}
                    className="flex items-center gap-1.5 bg-blue-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter un Utilisateur
                  </button>
                )}
              </div>
            </header>

            {/* DYNAMIC SCROLLABLE PAGE WORKSPACE CONTENT */}
            <div className="p-8 flex-1 overflow-y-auto flex flex-col min-h-0">
              
              {/* PAGE SUBHEADER */}
              <div className="mb-6">
                <h2 className="text-2xl font-black tracking-tight text-slate-900">
                  {activeTab === 'dashboard' && 'Tableau de bord global'}
                  {activeTab === 'patients' && 'Dossiers Patients'}
                  {activeTab === 'medecins' && 'Registre des Médecins'}
                  {activeTab === 'chambres' && 'Ressources Chambres'}
                  {activeTab === 'hospitalisations' && 'Fiches Hospitalisations'}
                  {activeTab === 'traitements' && 'Journal des Traitements'}
                  {activeTab === 'utilisateurs' && 'Comptes Utilisateurs'}
                  {activeTab === 'database' && 'Base de données & Publication'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {activeTab === 'dashboard' && 'Statistiques issues des données cliniques de l\'établissement en temps réel.'}
                  {activeTab === 'patients' && "Gestion complète de l'état civil, des dossiers médicaux et des contacts."}
                  {activeTab === 'medecins' && "Registre des praticiens médicaux référents et de leurs spécialités."}
                  {activeTab === 'chambres' && "Suivi de la capacité des lits hospitaliers en temps réel par chambre."}
                  {activeTab === 'hospitalisations' && "Admission clinique des patients, affectation des lits et des médecins."}
                  {activeTab === 'traitements' && "Registre d'administration des soins cliniques et des ordonnances."}
                  {activeTab === 'utilisateurs' && "Contrôle d'accès au système HospitCare (Privilèges Admin/Infirmier)."}
                  {activeTab === 'database' && "Administration système : purge des données cliniques, réinitialisation et outils de déploiement."}
                </p>
              </div>

              {/* TAB CONTENT: DASHBOARD */}
              {activeTab === 'dashboard' && (
                <div className="space-y-8 flex-1 flex flex-col min-h-0">
                  {/* Warning banner for Infirmiers inside the page */}
                  {currentUser.role === 'INFIRMIER' && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-xl flex items-start gap-3">
                      <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-xs">Privilèges restreints (Infirmier)</h4>
                        <p className="text-[11px] text-amber-800 mt-0.5">
                          Conformément à votre profil, vous pouvez consulter toutes les fiches, saisir les traitements et admettre des patients. Les suppressions et les modifications structurelles (Chambres, Personnel, Médecins) exigent le rôle d'Administrateur.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 4 STATS CARDS GRID */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* STAT CARD 1: PATIENTS TOTAL */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Patients Totaux</div>
                        <span className="text-blue-500 bg-blue-50 px-2 py-0.5 rounded text-[10px] font-bold border border-blue-100">
                          +12%
                        </span>
                      </div>
                      <div className="text-3xl font-black text-slate-900">{statsTotalPatients}</div>
                      <div className="text-[10px] text-slate-400 mt-1 font-medium">Dossiers médicaux actifs</div>
                      <div className="mt-3 pt-2.5 border-t border-slate-100 text-[10px] font-medium text-slate-400 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-blue-500" />
                        <span>Fiche clinique active</span>
                      </div>
                    </div>

                    {/* STAT CARD 2: ADMISSIONS */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Hospitalisations</div>
                        <span className="text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-100">
                          EN COURS
                        </span>
                      </div>
                      <div className="text-3xl font-black text-slate-900">{statsActiveHospitalisations}</div>
                      <div className="text-[10px] text-slate-400 mt-1 font-medium">
                        Taux occupation : {Math.round((statsActiveHospitalisations / (chambres.reduce((acc, c) => acc + c.capacite, 0) || 1)) * 100)}%
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-slate-100 text-[10px] font-medium text-slate-400 flex items-center gap-1">
                        <Activity className="w-3 h-3 text-emerald-500" />
                        <span>En cours de surveillance</span>
                      </div>
                    </div>

                    {/* STAT CARD 3: MEDICINS */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Médecins</div>
                        <span className="text-slate-500 bg-slate-50 px-2 py-0.5 rounded text-[10px] font-bold border border-slate-200">
                          ACTIFS
                        </span>
                      </div>
                      <div className="text-3xl font-black text-slate-900">{statsActiveMedecins}</div>
                      <div className="text-[10px] text-slate-400 mt-1 font-medium">{medecins.length} médecins enregistrés</div>
                      <div className="mt-3 pt-2.5 border-t border-slate-100 text-[10px] font-medium text-slate-400 flex items-center gap-1">
                        <Stethoscope className="w-3 h-3 text-slate-500" />
                        <span>Médecins mobilisés</span>
                      </div>
                    </div>

                    {/* STAT CARD 4: ROOM CAPACITY */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Chambres</div>
                        <span className="text-amber-500 bg-amber-50 px-2 py-0.5 rounded text-[10px] font-bold border border-amber-100">
                          {statsChambres.disponibles} LIBRES
                        </span>
                      </div>
                      <div className="text-3xl font-black text-slate-900">{chambres.length}</div>
                      <div className="text-[10px] text-slate-400 mt-1 font-medium">Capacité totale de l'aile A</div>
                      <div className="mt-3 pt-2.5 border-t border-slate-100 text-[10px] font-medium text-slate-400 flex items-center gap-1">
                        <Bed className="w-3 h-3 text-amber-500" />
                        <span>Lits d'hospitalisation</span>
                      </div>
                    </div>
                  </div>

                  {/* BOTTOM GRIDS: LAST ADMISSIONS & ORM FOCUS */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
                    {/* Recent Hospitalisations table */}
                    <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col min-h-[350px]">
                      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="font-bold text-slate-800 text-sm">Hospitalisations Actives</h3>
                        <button 
                          onClick={() => handleTabChange('hospitalisations')}
                          className="px-3 py-1 text-xs border border-slate-200 rounded-md hover:bg-slate-50 transition-colors font-semibold"
                        >
                          Gérer tout
                        </button>
                      </div>
                      <div className="flex-1 overflow-auto">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="bg-slate-50/50">
                              <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Patient</th>
                              <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Médecin Référent</th>
                              <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Chambre</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {statsLastAdmissions.slice(0, 4).map((hosp) => {
                              const pat = patients.find(p => p.id === hosp.patient_id);
                              const med = medecins.find(m => m.id === hosp.medecin_id);
                              const ch = chambres.find(c => c.id === hosp.chambre_id);
                              return (
                                <tr key={hosp.id} className="hover:bg-slate-50/80 transition-colors">
                                  <td className="px-6 py-3.5">
                                    <div className="text-xs font-bold text-slate-950">{pat?.nom} {pat?.prenom}</div>
                                    <div className="text-[10px] text-slate-400">ID: #PT-{pat?.id.toString().padStart(4, '0')}</div>
                                  </td>
                                  <td className="px-6 py-3.5">
                                    <div className="text-xs font-semibold text-slate-800">Dr. {med?.nom}</div>
                                    <div className="text-[10px] text-slate-400">{med?.specialite}</div>
                                  </td>
                                  <td className="px-6 py-3.5">
                                    <span className="text-xs text-slate-600 font-mono font-bold">Ch. {ch?.numero_chambre}</span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Real-time metrics and Quick Actions */}
                    <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-blue-600 mb-4">
                          <Activity className="w-5 h-5 shrink-0" />
                          <h4 className="text-xs font-bold uppercase tracking-wider">État d'Occupation de l'Aile</h4>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed mb-4">
                          Analyse en temps réel de la répartition des lits d'hospitalisation de l'aile clinique active.
                        </p>

                        <div className="space-y-4">
                          {/* Occupancy bar */}
                          <div>
                            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                              <span>Taux d'occupation global</span>
                              <span>
                                {Math.round((statsActiveHospitalisations / (chambres.reduce((acc, c) => acc + c.capacite, 0) || 1)) * 100)}%
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                              <div 
                                className="h-full rounded-full bg-blue-600 transition-all duration-500"
                                style={{ width: `${(statsActiveHospitalisations / (chambres.reduce((acc, c) => acc + c.capacite, 0) || 1)) * 100}%` }}
                              ></div>
                            </div>
                            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                              <span>{statsActiveHospitalisations} lits occupés</span>
                              <span>{chambres.reduce((acc, c) => acc + c.capacite, 0)} lits totaux</span>
                            </div>
                          </div>

                          {/* Quick status breakdown */}
                          <div className="grid grid-cols-2 gap-3 pt-2">
                            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Chambres saturées</div>
                              <div className="text-lg font-black text-slate-800 mt-1">
                                {chambres.filter(c => getRoomActiveHospCount(c.id) >= c.capacite).length}
                              </div>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Chambres disponibles</div>
                              <div className="text-lg font-black text-slate-800 mt-1">
                                {chambres.filter(c => getRoomActiveHospCount(c.id) < c.capacite).length}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-100">
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <Clock className="w-3.5 h-3.5 text-blue-500" />
                          <span>Dernière mise à jour : instantanée (React state)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: DATABASE ADMINISTRATION (ADMIN ONLY) */}
              {activeTab === 'database' && (
                <div className="space-y-6 flex-1 flex flex-col">
                  {/* SÉLECTEUR D'ENVIRONNEMENT DE DONNÉES / DEMO VS VIDE */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100 p-6 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0">
                    <div className="space-y-1.5 text-left">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                          patients.length > 0 ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}>
                          Mode Actuel : {patients.length > 0 ? 'Démonstration (Données chargées)' : 'Clinique à Blanc (Base de données vide)'}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-800">Sélecteur d'Environnement de Données</h4>
                      <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
                        Choisissez de démarrer avec une clinique entièrement **vide** (pour enregistrer vos propres patients réels) ou de charger des **données de démonstration** pré-configurées.
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto shrink-0">
                      <button
                        onClick={() => {
                          setConfirmModal({
                            isOpen: true,
                            title: "Passer au Mode Clinique Réel (Vide)",
                            message: "Voulez-vous effacer TOUTES les données cliniques actuelles (patients, médecins, lits, traitements) pour démarrer à blanc ? Cela vous permettra de configurer votre hôpital proprement.",
                            variant: "danger",
                            onConfirm: () => {
                              setPatients([]);
                              setMedecins([]);
                              setChambres([]);
                              setHospitalisations([]);
                              setTraitements([]);
                              triggerToast("Passage en base de données vide réussi !", "success");
                            }
                          });
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 ${
                          patients.length === 0 
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-100/30' 
                            : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
                        }`}
                      >
                        <Database className="w-3.5 h-3.5" /> Clinique à Blanc (Vide)
                      </button>
                      <button
                        onClick={() => {
                          setConfirmModal({
                            isOpen: true,
                            title: "Charger les données de démonstration",
                            message: "Voulez-vous charger le jeu complet d'enregistrements d'exemples (11 patients, 5 médecins spécialistes, 6 chambres, hospitalisations actives et traitements) ?",
                            variant: "warning",
                            onConfirm: () => {
                              setPatients(initialPatients);
                              setMedecins(initialMedecins);
                              setChambres(initialChambres);
                              setHospitalisations(initialHospitalisations);
                              setTraitements(initialTraitements);
                              triggerToast("Données de démonstration chargées avec succès !", "success");
                            }
                          });
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 ${
                          patients.length > 0 
                            ? 'bg-amber-600 text-white border-amber-600 shadow-md shadow-amber-100/30' 
                            : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
                        }`}
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Charger Données Démo
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* CARD 1: COMPLETE PURGE */}
                    <div className="bg-white rounded-xl border border-rose-100 shadow-sm p-6 flex flex-col justify-between">
                      <div>
                        <div className="bg-rose-50 text-rose-600 w-10 h-10 rounded-xl flex items-center justify-center mb-4 border border-rose-100">
                          <Trash2 className="w-5 h-5" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Purge des données cliniques</h3>
                        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                          Supprime instantanément tous les dossiers patients, hospitalisations, traitements, registres de médecins et chambres.
                        </p>
                        <div className="bg-rose-50 border border-rose-100 p-3 rounded-lg mt-4 text-[11px] text-rose-800 font-semibold flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <span>Cette action est irréversible. Les comptes utilisateurs du personnel sont conservés pour garantir votre accès.</span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setConfirmModal({
                            isOpen: true,
                            title: "Purge complète des données cliniques",
                            message: "Êtes-vous sûr de vouloir supprimer TOUTES les données cliniques (Patients, Médecins, Chambres, Admissions, Traitements) ? Cette action est définitive et irréversible.",
                            variant: "danger",
                            onConfirm: () => {
                              setPatients([]);
                              setMedecins([]);
                              setChambres([]);
                              setHospitalisations([]);
                              setTraitements([]);
                              triggerToast("Toutes les données cliniques ont été purgées avec succès.", "success");
                            }
                          });
                        }}
                        className="mt-6 w-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition shadow-md shadow-rose-100/50 flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" /> Purger les données cliniques
                      </button>
                    </div>

                    {/* CARD 2: PURGE SELECTIVE (PATIENT & MEDICAL DATA) */}
                    <div className="bg-white rounded-xl border border-amber-100 shadow-sm p-6 flex flex-col justify-between">
                      <div>
                        <div className="bg-amber-50 text-amber-600 w-10 h-10 rounded-xl flex items-center justify-center mb-4 border border-amber-100">
                          <ClipboardPlus className="w-5 h-5" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Purger Admissions & Soins</h3>
                        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                          Vide uniquement le journal des hospitalisations et les traitements administrés. Conserve les patients, médecins et chambres.
                        </p>
                        <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg mt-4 text-[11px] text-amber-800 font-medium flex items-start gap-2">
                          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>Idéal pour remettre à zéro l'occupation des lits sans devoir ressaisir l'état civil des patients ni les spécialités des médecins.</span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setConfirmModal({
                            isOpen: true,
                            title: "Réinitialisation des admissions et soins",
                            message: "Êtes-vous sûr de vouloir vider l'historique complet des hospitalisations et des traitements ? Les fiches de base des patients et des médecins seront conservées.",
                            variant: "warning",
                            onConfirm: () => {
                              setHospitalisations([]);
                              setTraitements([]);
                              triggerToast("Le journal d'occupation des lits et traitements a été réinitialisé.", "success");
                            }
                          });
                        }}
                        className="mt-6 w-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition shadow-md shadow-amber-100/50 flex items-center justify-center gap-2"
                      >
                        <RefreshCw className="w-4 h-4" /> Vider Admissions & Soins
                      </button>
                    </div>
                  </div>

                  {/* SGBD INTERACTIF / DATABASE MANAGER PANEL */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="bg-slate-900 px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-950 gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="bg-blue-600/10 text-blue-400 p-2 rounded-lg border border-blue-500/20">
                          <Database className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                          <h3 className="text-sm font-black text-white uppercase tracking-wider">Console d'Administration SGBD</h3>
                          <p className="text-[10px] text-slate-400 font-medium">Visualisation de schéma, intégrité référentielle, exploration de tables et requêtes SQL</p>
                        </div>
                      </div>

                      {/* DBMS Navigation tabs */}
                      <div className="flex bg-slate-950/60 p-1 rounded-lg border border-slate-800 self-stretch sm:self-auto">
                        <button
                          onClick={() => setDbmsActiveTab('schema')}
                          className={`flex-1 sm:flex-initial px-3 py-1 text-[11px] font-bold rounded-md transition-all flex items-center justify-center gap-1.5 ${dbmsActiveTab === 'schema' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                        >
                          <Link className="w-3 h-3" /> Modèle Relationnel
                        </button>
                        <button
                          onClick={() => { setDbmsActiveTab('tables'); setDbmsSqlResult(null); }}
                          className={`flex-1 sm:flex-initial px-3 py-1 text-[11px] font-bold rounded-md transition-all flex items-center justify-center gap-1.5 ${dbmsActiveTab === 'tables' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                        >
                          <Table className="w-3 h-3" /> Explorateur de Tables
                        </button>
                        <button
                          onClick={() => { setDbmsActiveTab('sql'); handleExecuteSql(dbmsSqlQuery); }}
                          className={`flex-1 sm:flex-initial px-3 py-1 text-[11px] font-bold rounded-md transition-all flex items-center justify-center gap-1.5 ${dbmsActiveTab === 'sql' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                        >
                          <Terminal className="w-3 h-3" /> Requêtes SQL
                        </button>
                      </div>
                    </div>

                    <div className="p-6">
                      {/* SUB-TAB 1: RELATIONAL SCHEMA / MCD-MLD */}
                      {dbmsActiveTab === 'schema' && (
                        <div className="space-y-6">
                          {/* SCHEMA DESKTOP HEADER & SEARCH */}
                          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                            <div className="space-y-1">
                              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                                <Compass className="w-4 h-4 text-blue-600" />
                                Modèle Physique des Données (MPD) Interactif
                              </h4>
                              <p className="text-[11px] text-slate-500">
                                Visualisez et explorez l'intégrité référentielle, les clés primaires (PK) et étrangères (FK) du SGBD.
                              </p>
                            </div>
                            <div className="flex items-center gap-2.5 w-full md:w-auto">
                              <div className="relative flex-1 md:w-64">
                                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                  type="text"
                                  placeholder="Rechercher un attribut (ex: id, nom)..."
                                  value={dbmsSchemaSearch}
                                  onChange={(e) => setDbmsSchemaSearch(e.target.value)}
                                  className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-800"
                                />
                                {dbmsSchemaSearch && (
                                  <button
                                    onClick={() => setDbmsSchemaSearch('')}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-slate-600 font-bold"
                                  >
                                    Effacer
                                  </button>
                                )}
                              </div>
                              {(dbmsHoveredTable || dbmsSelectedDiagramTable || dbmsHoveredRelation) && (
                                <button
                                  onClick={() => {
                                    setDbmsSelectedDiagramTable(null);
                                    setDbmsHoveredTable(null);
                                    setDbmsHoveredRelation(null);
                                  }}
                                  className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-lg transition"
                                >
                                  Réinitialiser filtres
                                </button>
                              )}
                            </div>
                          </div>

                          {/* ERD CANVAS & INSPECTOR SIDE PANEL */}
                          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                            {/* LEFT: THE INTERACTIVE CANVAS */}
                            <div className="xl:col-span-3">
                              <div className="relative w-full overflow-x-auto border border-slate-800 bg-slate-950 rounded-xl shadow-2xl select-none">
                                <div className="w-[1020px] h-[600px] relative bg-slate-950 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:20px_20px] overflow-hidden">
                                  
                                  {/* INSTRUCTION CARD ON CANVAS */}
                                  <div className="absolute bottom-4 left-4 bg-slate-900/95 border border-slate-800 text-[10px] text-slate-300 p-2.5 rounded-lg max-w-xs space-y-1 backdrop-blur-md z-10">
                                    <div className="font-extrabold text-blue-400 uppercase tracking-wider flex items-center gap-1">
                                      <Info className="w-3 h-3" /> Navigation Interactive
                                    </div>
                                    <p className="leading-normal">
                                      • Passez la souris sur une table pour mettre en évidence ses dépendances.<br />
                                      • Cliquez sur une table pour l'inspecter et afficher ses scripts SQL DDL.<br />
                                      • Survolez une ligne de relation pour afficher les contraintes de clés.
                                    </p>
                                  </div>

                                  {/* RELATIONSHIP LINES OVERLAY */}
                                  <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                                    <defs>
                                      {/* GLOW FILTER */}
                                      <filter id="erd-glow" x="-10%" y="-10%" width="120%" height="120%">
                                        <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                                        <feMerge>
                                          <feMergeNode in="coloredBlur"/>
                                          <feMergeNode in="SourceGraphic"/>
                                        </feMerge>
                                      </filter>
                                      
                                      {/* MARKER ARROW FOR ENDS */}
                                      <marker
                                        id="erd-arrow"
                                        viewBox="0 0 10 10"
                                        refX="8"
                                        refY="5"
                                        markerWidth="5"
                                        markerHeight="5"
                                        orient="auto-start-reverse"
                                      >
                                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
                                      </marker>
                                      <marker
                                        id="erd-arrow-active"
                                        viewBox="0 0 10 10"
                                        refX="8"
                                        refY="5"
                                        markerWidth="6"
                                        markerHeight="6"
                                        orient="auto-start-reverse"
                                      >
                                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#3b82f6" />
                                      </marker>
                                    </defs>

                                    {/* RELATION 1: patients.id -> hospitalisations.patient_id */}
                                    {/* start: (250, 86) | end: (380, 178) */}
                                    <g className="pointer-events-auto cursor-pointer"
                                       onMouseEnter={() => setDbmsHoveredRelation('patients_hospitalisations')}
                                       onMouseLeave={() => setDbmsHoveredRelation(null)}>
                                      {/* Invisible thick line for easy hover */}
                                      <path
                                        d="M 250 86 C 315 86, 315 178, 380 178"
                                        fill="none"
                                        stroke="transparent"
                                        strokeWidth="12"
                                      />
                                      {/* Glowing path on active */}
                                      {(dbmsHoveredRelation === 'patients_hospitalisations' || dbmsHoveredTable === 'patients' || dbmsHoveredTable === 'hospitalisations' || dbmsSelectedDiagramTable === 'patients' || dbmsSelectedDiagramTable === 'hospitalisations') && (
                                        <path
                                          d="M 250 86 C 315 86, 315 178, 380 178"
                                          fill="none"
                                          stroke="#3b82f6"
                                          strokeWidth="3.5"
                                          strokeOpacity="0.8"
                                          filter="url(#erd-glow)"
                                        />
                                      )}
                                      {/* Primary static path */}
                                      <path
                                        d="M 250 86 C 315 86, 315 178, 380 178"
                                        fill="none"
                                        stroke={dbmsHoveredRelation === 'patients_hospitalisations' ? '#3b82f6' : '#475569'}
                                        strokeWidth={dbmsHoveredRelation === 'patients_hospitalisations' ? '2.5' : '1.5'}
                                        markerEnd={dbmsHoveredRelation === 'patients_hospitalisations' ? 'url(#erd-arrow-active)' : 'url(#erd-arrow)'}
                                      />
                                      {/* Cardinality Pill badges */}
                                      <rect x="258" y="76" width="12" height="14" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
                                      <text x="261" y="87" fill="#94a3b8" fontSize="9" fontWeight="bold">1</text>

                                      <rect x="345" y="160" width="28" height="14" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
                                      <text x="348" y="171" fill="#94a3b8" fontSize="9" fontWeight="bold">0..N</text>
                                    </g>

                                    {/* RELATION 2: medecins.id -> hospitalisations.medecin_id */}
                                    {/* start: (250, 396) | end: (380, 210) */}
                                    <g className="pointer-events-auto cursor-pointer"
                                       onMouseEnter={() => setDbmsHoveredRelation('medecins_hospitalisations')}
                                       onMouseLeave={() => setDbmsHoveredRelation(null)}>
                                      <path
                                        d="M 250 396 C 315 396, 315 210, 380 210"
                                        fill="none"
                                        stroke="transparent"
                                        strokeWidth="12"
                                      />
                                      {(dbmsHoveredRelation === 'medecins_hospitalisations' || dbmsHoveredTable === 'medecins' || dbmsHoveredTable === 'hospitalisations' || dbmsSelectedDiagramTable === 'medecins' || dbmsSelectedDiagramTable === 'hospitalisations') && (
                                        <path
                                          d="M 250 396 C 315 396, 315 210, 380 210"
                                          fill="none"
                                          stroke="#6366f1"
                                          strokeWidth="3.5"
                                          strokeOpacity="0.8"
                                          filter="url(#erd-glow)"
                                        />
                                      )}
                                      <path
                                        d="M 250 396 C 315 396, 315 210, 380 210"
                                        fill="none"
                                        stroke={dbmsHoveredRelation === 'medecins_hospitalisations' ? '#6366f1' : '#475569'}
                                        strokeWidth={dbmsHoveredRelation === 'medecins_hospitalisations' ? '2.5' : '1.5'}
                                        markerEnd={dbmsHoveredRelation === 'medecins_hospitalisations' ? 'url(#erd-arrow-active)' : 'url(#erd-arrow)'}
                                      />
                                      <rect x="258" y="386" width="12" height="14" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
                                      <text x="261" y="397" fill="#94a3b8" fontSize="9" fontWeight="bold">1</text>

                                      <rect x="345" y="210" width="28" height="14" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
                                      <text x="348" y="221" fill="#94a3b8" fontSize="9" fontWeight="bold">0..N</text>
                                    </g>

                                    {/* RELATION 3: chambres.id -> hospitalisations.chambre_id */}
                                    {/* start: (380, 446) | end: (380, 242) (Loop connection outwards to X: 300) */}
                                    <g className="pointer-events-auto cursor-pointer"
                                       onMouseEnter={() => setDbmsHoveredRelation('chambres_hospitalisations')}
                                       onMouseLeave={() => setDbmsHoveredRelation(null)}>
                                      <path
                                        d="M 380 446 C 290 446, 290 242, 380 242"
                                        fill="none"
                                        stroke="transparent"
                                        strokeWidth="12"
                                      />
                                      {(dbmsHoveredRelation === 'chambres_hospitalisations' || dbmsHoveredTable === 'chambres' || dbmsHoveredTable === 'hospitalisations' || dbmsSelectedDiagramTable === 'chambres' || dbmsSelectedDiagramTable === 'hospitalisations') && (
                                        <path
                                          d="M 380 446 C 290 446, 290 242, 380 242"
                                          fill="none"
                                          stroke="#10b981"
                                          strokeWidth="3.5"
                                          strokeOpacity="0.8"
                                          filter="url(#erd-glow)"
                                        />
                                      )}
                                      <path
                                        d="M 380 446 C 290 446, 290 242, 380 242"
                                        fill="none"
                                        stroke={dbmsHoveredRelation === 'chambres_hospitalisations' ? '#10b981' : '#475569'}
                                        strokeWidth={dbmsHoveredRelation === 'chambres_hospitalisations' ? '2.5' : '1.5'}
                                        markerEnd={dbmsHoveredRelation === 'chambres_hospitalisations' ? 'url(#erd-arrow-active)' : 'url(#erd-arrow)'}
                                      />
                                      <rect x="330" y="446" width="12" height="14" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
                                      <text x="333" y="457" fill="#10b981" fontSize="9" fontWeight="bold">1</text>

                                      <rect x="310" y="235" width="28" height="14" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
                                      <text x="313" y="246" fill="#10b981" fontSize="9" fontWeight="bold">0..N</text>
                                    </g>

                                    {/* RELATION 4: hospitalisations.id -> traitements.hospitalisation_id */}
                                    {/* start: (625, 146) | end: (760, 118) */}
                                    <g className="pointer-events-auto cursor-pointer"
                                       onMouseEnter={() => setDbmsHoveredRelation('hospitalisations_traitements')}
                                       onMouseLeave={() => setDbmsHoveredRelation(null)}>
                                      <path
                                        d="M 625 146 C 692 146, 692 118, 760 118"
                                        fill="none"
                                        stroke="transparent"
                                        strokeWidth="12"
                                      />
                                      {(dbmsHoveredRelation === 'hospitalisations_traitements' || dbmsHoveredTable === 'hospitalisations' || dbmsHoveredTable === 'traitements' || dbmsSelectedDiagramTable === 'hospitalisations' || dbmsSelectedDiagramTable === 'traitements') && (
                                        <path
                                          d="M 625 146 C 692 146, 692 118, 760 118"
                                          fill="none"
                                          stroke="#ec4899"
                                          strokeWidth="3.5"
                                          strokeOpacity="0.8"
                                          filter="url(#erd-glow)"
                                        />
                                      )}
                                      <path
                                        d="M 625 146 C 692 146, 692 118, 760 118"
                                        fill="none"
                                        stroke={dbmsHoveredRelation === 'hospitalisations_traitements' ? '#ec4899' : '#475569'}
                                        strokeWidth={dbmsHoveredRelation === 'hospitalisations_traitements' ? '2.5' : '1.5'}
                                        markerEnd={dbmsHoveredRelation === 'hospitalisations_traitements' ? 'url(#erd-arrow-active)' : 'url(#erd-arrow)'}
                                      />
                                      <rect x="633" y="136" width="12" height="14" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
                                      <text x="636" y="147" fill="#94a3b8" fontSize="9" fontWeight="bold">1</text>

                                      <rect x="722" y="108" width="28" height="14" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
                                      <text x="725" y="119" fill="#94a3b8" fontSize="9" fontWeight="bold">0..N</text>
                                    </g>
                                  </svg>

                                  {/* THE 6 TABLE CARDS ABSOLUTELY POSITIONED */}
                                  
                                  {/* 1. TABLE: patients (Left: 20px, Top: 30px, Width: 230px) */}
                                  <div
                                    onClick={() => setDbmsSelectedDiagramTable('patients')}
                                    onMouseEnter={() => setDbmsHoveredTable('patients')}
                                    onMouseLeave={() => setDbmsHoveredTable(null)}
                                    style={{ left: '20px', top: '30px', width: '230px' }}
                                    className={`absolute rounded-xl border-2 shadow-2xl overflow-hidden transition-all duration-200 cursor-pointer ${
                                      dbmsSelectedDiagramTable === 'patients'
                                        ? 'border-blue-500 ring-4 ring-blue-500/10 scale-[1.02] z-20 shadow-blue-900/10'
                                        : dbmsHoveredTable === 'patients'
                                          ? 'border-blue-400 scale-[1.01] z-20 shadow-blue-900/5'
                                          : 'border-slate-800 bg-slate-900/90'
                                    }`}
                                  >
                                    <div className="bg-blue-950 px-3 h-10 flex items-center justify-between border-b border-blue-900/50">
                                      <span className="font-mono text-xs font-black text-blue-100 flex items-center gap-1.5 shrink-0">
                                        <Table className="w-3.5 h-3.5 text-blue-400" /> patients
                                      </span>
                                      <span className="text-[9px] bg-blue-900 text-blue-200 px-1.5 py-0.5 rounded font-bold font-mono">
                                        {patients.length} L
                                      </span>
                                    </div>
                                    <div className="text-[11px] divide-y divide-slate-800 bg-slate-900 font-mono text-slate-300">
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'id'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span className="font-bold flex items-center gap-1 text-amber-500"><Key className="w-3 h-3 text-amber-500" /> id</span>
                                        <span className="text-[9px] text-slate-500 font-bold">INT (PK)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'nom'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>nom</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(50)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'prenom'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>prenom</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(50)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'postnom'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>postnom</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(50)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'sexe'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>sexe</span>
                                        <span className="text-[9px] text-slate-500">CHAR(1)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'date_naissance'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>date_naissance</span>
                                        <span className="text-[9px] text-slate-500">DATE</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'adresse'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>adresse</span>
                                        <span className="text-[9px] text-slate-500">TEXT</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'telephone'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>telephone</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(20)</span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* 2. TABLE: medecins (Left: 20px, Top: 340px, Width: 230px) */}
                                  <div
                                    onClick={() => setDbmsSelectedDiagramTable('medecins')}
                                    onMouseEnter={() => setDbmsHoveredTable('medecins')}
                                    onMouseLeave={() => setDbmsHoveredTable(null)}
                                    style={{ left: '20px', top: '340px', width: '230px' }}
                                    className={`absolute rounded-xl border-2 shadow-2xl overflow-hidden transition-all duration-200 cursor-pointer ${
                                      dbmsSelectedDiagramTable === 'medecins'
                                        ? 'border-indigo-500 ring-4 ring-indigo-500/10 scale-[1.02] z-20 shadow-indigo-900/10'
                                        : dbmsHoveredTable === 'medecins'
                                          ? 'border-indigo-400 scale-[1.01] z-20 shadow-indigo-900/5'
                                          : 'border-slate-800 bg-slate-900/90'
                                    }`}
                                  >
                                    <div className="bg-indigo-950 px-3 h-10 flex items-center justify-between border-b border-indigo-900/50">
                                      <span className="font-mono text-xs font-black text-indigo-100 flex items-center gap-1.5 shrink-0">
                                        <Table className="w-3.5 h-3.5 text-indigo-400" /> medecins
                                      </span>
                                      <span className="text-[9px] bg-indigo-900 text-indigo-200 px-1.5 py-0.5 rounded font-bold font-mono">
                                        {medecins.length} L
                                      </span>
                                    </div>
                                    <div className="text-[11px] divide-y divide-slate-800 bg-slate-900 font-mono text-slate-300">
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'id'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span className="font-bold flex items-center gap-1 text-amber-500"><Key className="w-3 h-3 text-amber-500" /> id</span>
                                        <span className="text-[9px] text-slate-500 font-bold">INT (PK)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'nom'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>nom</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(50)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'prenom'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>prenom</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(50)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'postnom'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>postnom</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(50)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'specialite'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>specialite</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(100)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'telephone'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>telephone</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(20)</span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* 3. TABLE: hospitalisations (Left: 380px, Top: 90px, Width: 245px) */}
                                  <div
                                    onClick={() => setDbmsSelectedDiagramTable('hospitalisations')}
                                    onMouseEnter={() => setDbmsHoveredTable('hospitalisations')}
                                    onMouseLeave={() => setDbmsHoveredTable(null)}
                                    style={{ left: '380px', top: '90px', width: '245px' }}
                                    className={`absolute rounded-xl border-2 shadow-2xl overflow-hidden transition-all duration-200 cursor-pointer ${
                                      dbmsSelectedDiagramTable === 'hospitalisations'
                                        ? 'border-amber-500 ring-4 ring-amber-500/10 scale-[1.02] z-20 shadow-amber-900/10'
                                        : dbmsHoveredTable === 'hospitalisations'
                                          ? 'border-amber-400 scale-[1.01] z-20 shadow-amber-900/5'
                                          : 'border-slate-800 bg-slate-900/90'
                                    }`}
                                  >
                                    <div className="bg-amber-950 px-3 h-10 flex items-center justify-between border-b border-amber-900/50">
                                      <span className="font-mono text-xs font-black text-amber-100 flex items-center gap-1.5 shrink-0">
                                        <Table className="w-3.5 h-3.5 text-amber-400" /> hospitalisations
                                      </span>
                                      <span className="text-[9px] bg-amber-900 text-amber-200 px-1.5 py-0.5 rounded font-bold font-mono">
                                        {hospitalisations.length} L
                                      </span>
                                    </div>
                                    <div className="text-[11px] divide-y divide-slate-800 bg-slate-900 font-mono text-slate-300">
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'id'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span className="font-bold flex items-center gap-1 text-amber-500"><Key className="w-3 h-3 text-amber-500" /> id</span>
                                        <span className="text-[9px] text-slate-500 font-bold">INT (PK)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'patient_id'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span className="text-blue-400 font-bold flex items-center gap-1"><Link className="w-3 h-3 text-blue-400" /> patient_id</span>
                                        <span className="text-[9px] text-blue-500 font-bold">INT (FK)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'medecin_id'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span className="text-indigo-400 font-bold flex items-center gap-1"><Link className="w-3 h-3 text-indigo-400" /> medecin_id</span>
                                        <span className="text-[9px] text-indigo-500 font-bold">INT (FK)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'chambre_id'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span className="text-emerald-400 font-bold flex items-center gap-1"><Link className="w-3 h-3 text-emerald-400" /> chambre_id</span>
                                        <span className="text-[9px] text-emerald-500 font-bold">INT (FK)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'date_entree'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>date_entree</span>
                                        <span className="text-[9px] text-slate-500">DATETIME</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'date_sortie'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>date_sortie</span>
                                        <span className="text-[9px] text-slate-500">DATETIME NULL</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'motif'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>motif</span>
                                        <span className="text-[9px] text-slate-500">TEXT</span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* 4. TABLE: chambres (Left: 380px, Top: 390px, Width: 245px) */}
                                  <div
                                    onClick={() => setDbmsSelectedDiagramTable('chambres')}
                                    onMouseEnter={() => setDbmsHoveredTable('chambres')}
                                    onMouseLeave={() => setDbmsHoveredTable(null)}
                                    style={{ left: '380px', top: '390px', width: '245px' }}
                                    className={`absolute rounded-xl border-2 shadow-2xl overflow-hidden transition-all duration-200 cursor-pointer ${
                                      dbmsSelectedDiagramTable === 'chambres'
                                        ? 'border-emerald-500 ring-4 ring-emerald-500/10 scale-[1.02] z-20 shadow-emerald-900/10'
                                        : dbmsHoveredTable === 'chambres'
                                          ? 'border-emerald-400 scale-[1.01] z-20 shadow-emerald-900/5'
                                          : 'border-slate-800 bg-slate-900/90'
                                    }`}
                                  >
                                    <div className="bg-emerald-950 px-3 h-10 flex items-center justify-between border-b border-emerald-900/50">
                                      <span className="font-mono text-xs font-black text-emerald-100 flex items-center gap-1.5 shrink-0">
                                        <Table className="w-3.5 h-3.5 text-emerald-400" /> chambres
                                      </span>
                                      <span className="text-[9px] bg-emerald-900 text-emerald-200 px-1.5 py-0.5 rounded font-bold font-mono">
                                        {chambres.length} L
                                      </span>
                                    </div>
                                    <div className="text-[11px] divide-y divide-slate-800 bg-slate-900 font-mono text-slate-300">
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'id'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span className="font-bold flex items-center gap-1 text-amber-500"><Key className="w-3 h-3 text-amber-500" /> id</span>
                                        <span className="text-[9px] text-slate-500 font-bold">INT (PK)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'numero_chambre'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>numero_chambre</span>
                                        <span className="text-[9px] text-slate-500 font-semibold text-emerald-400">VARCHAR(10) U</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'capacite'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>capacite</span>
                                        <span className="text-[9px] text-slate-500">INT</span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* 5. TABLE: traitements (Left: 760px, Top: 30px, Width: 230px) */}
                                  <div
                                    onClick={() => setDbmsSelectedDiagramTable('traitements')}
                                    onMouseEnter={() => setDbmsHoveredTable('traitements')}
                                    onMouseLeave={() => setDbmsHoveredTable(null)}
                                    style={{ left: '760px', top: '30px', width: '230px' }}
                                    className={`absolute rounded-xl border-2 shadow-2xl overflow-hidden transition-all duration-200 cursor-pointer ${
                                      dbmsSelectedDiagramTable === 'traitements'
                                        ? 'border-pink-500 ring-4 ring-pink-500/10 scale-[1.02] z-20 shadow-pink-900/10'
                                        : dbmsHoveredTable === 'traitements'
                                          ? 'border-pink-400 scale-[1.01] z-20 shadow-pink-900/5'
                                          : 'border-slate-800 bg-slate-900/90'
                                    }`}
                                  >
                                    <div className="bg-pink-950 px-3 h-10 flex items-center justify-between border-b border-pink-900/50">
                                      <span className="font-mono text-xs font-black text-pink-100 flex items-center gap-1.5 shrink-0">
                                        <Table className="w-3.5 h-3.5 text-pink-400" /> traitements
                                      </span>
                                      <span className="text-[9px] bg-pink-900 text-pink-200 px-1.5 py-0.5 rounded font-bold font-mono">
                                        {traitements.length} L
                                      </span>
                                    </div>
                                    <div className="text-[11px] divide-y divide-slate-800 bg-slate-900 font-mono text-slate-300">
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'id'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span className="font-bold flex items-center gap-1 text-amber-500"><Key className="w-3 h-3 text-amber-500" /> id</span>
                                        <span className="text-[9px] text-slate-500 font-bold">INT (PK)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'hospitalisation_id'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span className="text-amber-400 font-bold flex items-center gap-1"><Link className="w-3 h-3 text-amber-400" /> hospitalisation_id</span>
                                        <span className="text-[9px] text-amber-500 font-bold">INT (FK)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'date_traitement'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>date_traitement</span>
                                        <span className="text-[9px] text-slate-500">DATETIME</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'description'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>description</span>
                                        <span className="text-[9px] text-slate-500">TEXT</span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* 6. TABLE: utilisateurs (Left: 760px, Top: 290px, Width: 230px) */}
                                  <div
                                    onClick={() => setDbmsSelectedDiagramTable('utilisateurs')}
                                    onMouseEnter={() => setDbmsHoveredTable('utilisateurs')}
                                    onMouseLeave={() => setDbmsHoveredTable(null)}
                                    style={{ left: '760px', top: '290px', width: '230px' }}
                                    className={`absolute rounded-xl border-2 shadow-2xl overflow-hidden transition-all duration-200 cursor-pointer ${
                                      dbmsSelectedDiagramTable === 'utilisateurs'
                                        ? 'border-purple-500 ring-4 ring-purple-500/10 scale-[1.02] z-20 shadow-purple-900/10'
                                        : dbmsHoveredTable === 'utilisateurs'
                                          ? 'border-purple-400 scale-[1.01] z-20 shadow-purple-900/5'
                                          : 'border-slate-800 bg-slate-900/90'
                                    }`}
                                  >
                                    <div className="bg-purple-950 px-3 h-10 flex items-center justify-between border-b border-purple-900/50">
                                      <span className="font-mono text-xs font-black text-purple-100 flex items-center gap-1.5 shrink-0">
                                        <Table className="w-3.5 h-3.5 text-purple-400" /> utilisateurs
                                      </span>
                                      <span className="text-[9px] bg-purple-900 text-purple-200 px-1.5 py-0.5 rounded font-bold font-mono">
                                        {utilisateurs.length} L
                                      </span>
                                    </div>
                                    <div className="text-[11px] divide-y divide-slate-800 bg-slate-900 font-mono text-slate-300">
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'id'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span className="font-bold flex items-center gap-1 text-amber-500"><Key className="w-3 h-3 text-amber-500" /> id</span>
                                        <span className="text-[9px] text-slate-500 font-bold">INT (PK)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'username'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>username</span>
                                        <span className="text-[9px] text-emerald-400">VARCHAR(50) U</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'email'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>email</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(100)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'first_name'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>first_name</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(50)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'last_name'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>last_name</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(50)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'role'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>role</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(20)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'password'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>password</span>
                                        <span className="text-[9px] text-slate-500">VARCHAR(100)</span>
                                      </div>
                                      <div className={`h-8 py-1 px-3 flex items-center justify-between hover:bg-slate-800 ${dbmsSchemaSearch && 'is_active'.includes(dbmsSchemaSearch.toLowerCase()) ? 'bg-amber-500/20 text-amber-200 font-bold' : ''}`}>
                                        <span>is_active</span>
                                        <span className="text-[9px] text-slate-500">BOOLEAN</span>
                                      </div>
                                    </div>
                                  </div>

                                </div>
                              </div>
                            </div>

                            {/* RIGHT: REFERENTIAL INSPECTOR PANEL */}
                            <div className="xl:col-span-1 bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-sm min-h-[400px]">
                              {dbmsSelectedDiagramTable ? (
                                <div className="space-y-4 flex-1 flex flex-col min-h-0">
                                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
                                    <div className="flex items-center gap-2">
                                      <div className={`w-2.5 h-2.5 rounded-full ${
                                        dbmsSelectedDiagramTable === 'patients' ? 'bg-blue-500' :
                                        dbmsSelectedDiagramTable === 'medecins' ? 'bg-indigo-500' :
                                        dbmsSelectedDiagramTable === 'hospitalisations' ? 'bg-amber-500' :
                                        dbmsSelectedDiagramTable === 'chambres' ? 'bg-emerald-500' :
                                        dbmsSelectedDiagramTable === 'traitements' ? 'bg-pink-500' : 'bg-purple-500'
                                      }`} />
                                      <span className="font-mono text-xs font-black text-slate-800 uppercase">
                                        Table: {dbmsSelectedDiagramTable}
                                      </span>
                                    </div>
                                    <button
                                      onClick={() => setDbmsSelectedDiagramTable(null)}
                                      className="text-slate-400 hover:text-slate-600 text-xs font-bold"
                                    >
                                      Fermer
                                    </button>
                                  </div>

                                  <div className="space-y-3.5 flex-1 overflow-y-auto pr-1">
                                    <div>
                                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Description</span>
                                      <p className="text-xs text-slate-600 leading-relaxed">
                                        {dbmsSelectedDiagramTable === 'patients' && "Contient l'état civil, les dossiers d'admission de base et le contact téléphonique de tous les patients enregistrés de l'hôpital."}
                                        {dbmsSelectedDiagramTable === 'medecins' && "Registre complet des praticiens, médecins spécialistes et chirurgiens référents habilités à superviser les admissions et prescrire des soins."}
                                        {dbmsSelectedDiagramTable === 'chambres' && "Gestion physique de la capacité des lits. Chaque chambre dispose d'un numéro unique et d'un seuil de lits limitant les admissions simultanées."}
                                        {dbmsSelectedDiagramTable === 'hospitalisations' && "Table pivot d'admission clinique. Interconnecte un Patient avec un Médecin responsable et une Chambre attribuée avec dates d'entrée et de sortie."}
                                        {dbmsSelectedDiagramTable === 'traitements' && "Journal de soins cliniques. Associe des prescriptions et comptes-rendus de soins médicaux à des hospitalisations en cours ou passées."}
                                        {dbmsSelectedDiagramTable === 'utilisateurs' && "Table de contrôle d'accès utilisateur. Héberge les comptes de connexion chiffrés pour les rôles Administrateur et Infirmier."}
                                      </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2.5">
                                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                        <span className="text-[9px] font-black text-slate-400 uppercase block">Clé Primaire</span>
                                        <span className="font-mono text-xs font-bold text-slate-700">id (INT PK)</span>
                                      </div>
                                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                        <span className="text-[9px] font-black text-slate-400 uppercase block">Enregistrements</span>
                                        <span className="font-mono text-xs font-bold text-slate-700">
                                          {dbmsSelectedDiagramTable === 'patients' ? patients.length :
                                           dbmsSelectedDiagramTable === 'medecins' ? medecins.length :
                                           dbmsSelectedDiagramTable === 'hospitalisations' ? hospitalisations.length :
                                           dbmsSelectedDiagramTable === 'chambres' ? chambres.length :
                                           dbmsSelectedDiagramTable === 'traitements' ? traitements.length : utilisateurs.length} lignes
                                        </span>
                                      </div>
                                    </div>

                                    <div>
                                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Relations Référentielles</span>
                                      <div className="space-y-1.5">
                                        {dbmsSelectedDiagramTable === 'patients' && (
                                          <div className="bg-blue-50/50 text-[11px] text-blue-800 p-2.5 rounded-lg border border-blue-100 leading-normal">
                                            <strong>Relation 1:N</strong> : Un patient peut avoir **plusieurs** hospitalisations associées (0..N). L'intégrité interdit de supprimer un patient ayant un historique d'admission actif.
                                          </div>
                                        )}
                                        {dbmsSelectedDiagramTable === 'medecins' && (
                                          <div className="bg-indigo-50/50 text-[11px] text-indigo-800 p-2.5 rounded-lg border border-indigo-100 leading-normal">
                                            <strong>Relation 1:N</strong> : Un médecin référent peut superviser **plusieurs** hospitalisations de patients.
                                          </div>
                                        )}
                                        {dbmsSelectedDiagramTable === 'chambres' && (
                                          <div className="bg-emerald-50/50 text-[11px] text-emerald-800 p-2.5 rounded-lg border border-emerald-100 leading-normal">
                                            <strong>Contrainte d'Intégrité</strong> : Une chambre peut accueillir des hospitalisations dans la limite de sa capacité. Le système bloque les admissions si la capacité de lits est atteinte.
                                          </div>
                                        )}
                                        {dbmsSelectedDiagramTable === 'hospitalisations' && (
                                          <div className="space-y-1 text-[10px] text-slate-600">
                                            <div className="flex items-center gap-1.5 p-1 bg-slate-50 rounded border border-slate-100">
                                              <ArrowRight className="w-3 h-3 text-blue-500 shrink-0" />
                                              <span>Clé Étrangère <code className="bg-white px-1 py-0.2 rounded border">patient_id</code> réfère à <code className="font-semibold text-slate-800">patients.id</code></span>
                                            </div>
                                            <div className="flex items-center gap-1.5 p-1 bg-slate-50 rounded border border-slate-100">
                                              <ArrowRight className="w-3 h-3 text-indigo-500 shrink-0" />
                                              <span>Clé Étrangère <code className="bg-white px-1 py-0.2 rounded border">medecin_id</code> réfère à <code className="font-semibold text-slate-800">medecins.id</code></span>
                                            </div>
                                            <div className="flex items-center gap-1.5 p-1 bg-slate-50 rounded border border-slate-100">
                                              <ArrowRight className="w-3 h-3 text-emerald-500 shrink-0" />
                                              <span>Clé Étrangère <code className="bg-white px-1 py-0.2 rounded border">chambre_id</code> réfère à <code className="font-semibold text-slate-800">chambres.id</code></span>
                                            </div>
                                          </div>
                                        )}
                                        {dbmsSelectedDiagramTable === 'traitements' && (
                                          <div className="bg-pink-50/50 text-[11px] text-pink-800 p-2.5 rounded-lg border border-pink-100 leading-normal">
                                            <strong>Clé Étrangère</strong> : <code className="bg-white px-1 font-mono rounded">hospitalisation_id</code> réfère à <code className="font-mono font-bold text-slate-900">hospitalisations.id</code>. Les soins médicaux s'éteignent ou se suppriment si l'admission parente est supprimée.
                                          </div>
                                        )}
                                        {dbmsSelectedDiagramTable === 'utilisateurs' && (
                                          <div className="bg-purple-50 text-[10px] text-purple-800 p-2.5 rounded-lg border border-purple-100 leading-normal">
                                            Table autonome. Utilisée pour stocker les profils d'authentification et autoriser les opérations sur l'ensemble de l'application selon les privilèges.
                                          </div>
                                        )}
                                      </div>
                                    </div>

                                    <div>
                                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Script SQL de Définition (DDL)</span>
                                      <div className="relative bg-slate-900 rounded-lg p-2.5 border border-slate-950 max-h-40 overflow-y-auto font-mono text-[9px] text-emerald-400 select-text leading-tight whitespace-pre">
                                        {dbmsSelectedDiagramTable === 'patients' && `CREATE TABLE patients (
  id INT AUTO_INCREMENT,
  nom VARCHAR(50) NOT NULL,
  prenom VARCHAR(50) NOT NULL,
  postnom VARCHAR(50),
  sexe CHAR(1) CHECK (sexe IN ('M','F')),
  date_naissance DATE,
  adresse TEXT,
  telephone VARCHAR(20),
  PRIMARY KEY (id)
);`}
                                        {dbmsSelectedDiagramTable === 'medecins' && `CREATE TABLE medecins (
  id INT AUTO_INCREMENT,
  nom VARCHAR(50) NOT NULL,
  prenom VARCHAR(50) NOT NULL,
  postnom VARCHAR(50),
  specialite VARCHAR(100) NOT NULL,
  telephone VARCHAR(20),
  PRIMARY KEY (id)
);`}
                                        {dbmsSelectedDiagramTable === 'chambres' && `CREATE TABLE chambres (
  id INT AUTO_INCREMENT,
  numero_chambre VARCHAR(10) UNIQUE,
  capacite INT NOT NULL,
  PRIMARY KEY (id)
);`}
                                        {dbmsSelectedDiagramTable === 'hospitalisations' && `CREATE TABLE hospitalisations (
  id INT AUTO_INCREMENT,
  patient_id INT NOT NULL,
  medecin_id INT NOT NULL,
  chambre_id INT NOT NULL,
  date_entree DATETIME NOT NULL,
  date_sortie DATETIME NULL,
  motif TEXT,
  PRIMARY KEY (id),
  FOREIGN KEY (patient_id) 
    REFERENCES patients(id) 
    ON DELETE RESTRICT,
  FOREIGN KEY (medecin_id) 
    REFERENCES medecins(id)
    ON DELETE RESTRICT,
  FOREIGN KEY (chambre_id) 
    REFERENCES chambres(id)
    ON DELETE RESTRICT
);`}
                                        {dbmsSelectedDiagramTable === 'traitements' && `CREATE TABLE traitements (
  id INT AUTO_INCREMENT,
  hospitalisation_id INT NOT NULL,
  date_traitement DATETIME NOT NULL,
  description TEXT NOT NULL,
  PRIMARY KEY (id),
  FOREIGN KEY (hospitalisation_id) 
    REFERENCES hospitalisations(id)
    ON DELETE CASCADE
);`}
                                        {dbmsSelectedDiagramTable === 'utilisateurs' && `CREATE TABLE utilisateurs (
  id INT AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE,
  email VARCHAR(100) NOT NULL,
  first_name VARCHAR(50),
  last_name VARCHAR(50),
  role VARCHAR(20) DEFAULT 'INFIRMIER',
  password VARCHAR(100) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  PRIMARY KEY (id)
);`}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="pt-3 border-t border-slate-100 shrink-0 space-y-2">
                                    <button
                                      onClick={() => {
                                        setDbmsSelectedTable(dbmsSelectedDiagramTable);
                                        setDbmsActiveTab('tables');
                                        triggerToast(`Explorateur de tables chargé avec : ${dbmsSelectedDiagramTable}`, 'success');
                                      }}
                                      className="w-full bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold py-2 rounded-lg transition shadow-sm flex items-center justify-center gap-1.5"
                                    >
                                      <FileSpreadsheet className="w-3.5 h-3.5" /> Explorer cette table
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-4 flex-1 flex flex-col justify-center items-center text-center py-6">
                                  <div className="bg-slate-50 text-slate-400 w-12 h-12 rounded-xl flex items-center justify-center mb-2 border border-slate-100">
                                    <Layers className="w-6 h-6 text-slate-400" />
                                  </div>
                                  <div className="space-y-1 max-w-xs">
                                    <h4 className="text-xs font-black text-slate-700 uppercase">Inspecteur SGBD</h4>
                                    <p className="text-[11px] text-slate-400 leading-normal">
                                      Cliquez sur une table ou survolez une relation sur le diagramme de gauche pour inspecter sa structure physique et ses contraintes.
                                    </p>
                                  </div>

                                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 w-full text-left space-y-2 mt-4 text-[10px]">
                                    <span className="font-extrabold text-slate-400 uppercase tracking-wider block">Métadonnées du SGBD</span>
                                    <div className="flex justify-between border-b border-slate-100 py-1">
                                      <span className="text-slate-500">Moteur</span>
                                      <span className="font-mono text-slate-700 font-bold">Relational JS-Engine</span>
                                    </div>
                                    <div className="flex justify-between border-b border-slate-100 py-1">
                                      <span className="text-slate-500">Nb Tables</span>
                                      <span className="font-mono text-slate-700 font-bold">6 tables</span>
                                    </div>
                                    <div className="flex justify-between border-b border-slate-100 py-1">
                                      <span className="text-slate-500">Contraintes FK</span>
                                      <span className="font-mono text-slate-700 font-bold">4 contraintes</span>
                                    </div>
                                    <div className="flex justify-between py-1">
                                      <span className="text-slate-500">Type de base</span>
                                      <span className="font-mono text-slate-700 font-bold">Relational DBMS</span>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                        </div>
                      )}

                      {/* SUB-TAB 2: INTERACTIVE TABLE EXPLORER / BROWSER */}
                      {dbmsActiveTab === 'tables' && (
                        <div className="space-y-4">
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-bold text-slate-600 uppercase">Sélectionner la Table :</span>
                              <select
                                value={dbmsSelectedTable}
                                onChange={(e) => setDbmsSelectedTable(e.target.value)}
                                className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-800"
                              >
                                <option value="patients">patients (Dossiers patients)</option>
                                <option value="medecins">medecins (Registre médical)</option>
                                <option value="chambres">chambres (Lits et capacités)</option>
                                <option value="hospitalisations">hospitalisations (Admissions)</option>
                                <option value="traitements">traitements (Journal clinique)</option>
                                <option value="utilisateurs">utilisateurs (Comptes du personnel)</option>
                              </select>
                            </div>
                            <span className="text-[11px] font-bold text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm flex items-center gap-1.5">
                              <FileSpreadsheet className="w-3.5 h-3.5 text-blue-500" />
                              Volume de la table : {
                                dbmsSelectedTable === 'patients' ? patients.length :
                                dbmsSelectedTable === 'medecins' ? medecins.length :
                                dbmsSelectedTable === 'chambres' ? chambres.length :
                                dbmsSelectedTable === 'hospitalisations' ? hospitalisations.length :
                                dbmsSelectedTable === 'traitements' ? traitements.length :
                                utilisateurs.length
                              } enregistrements
                            </span>
                          </div>

                          {/* Data table render */}
                          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                  <tr>
                                    {dbmsSelectedTable === 'patients' && (
                                      <>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider font-mono">id (PK)</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">nom / postnom</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">prenom</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">sexe</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">naissance</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">téléphone</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">adresse</th>
                                      </>
                                    )}
                                    {dbmsSelectedTable === 'medecins' && (
                                      <>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider font-mono">id (PK)</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">nom / postnom</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">prenom</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">spécialité</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">téléphone</th>
                                      </>
                                    )}
                                    {dbmsSelectedTable === 'chambres' && (
                                      <>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider font-mono">id (PK)</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">numéro chambre</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">capacité lits</th>
                                      </>
                                    )}
                                    {dbmsSelectedTable === 'hospitalisations' && (
                                      <>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider font-mono">id (PK)</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider font-mono">patient_id (FK)</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider font-mono">medecin_id (FK)</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider font-mono">chambre_id (FK)</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">date entrée</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">date sortie</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">motif</th>
                                      </>
                                    )}
                                    {dbmsSelectedTable === 'traitements' && (
                                      <>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider font-mono">id (PK)</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider font-mono">hospitalisation_id (FK)</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">date traitement</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">description / ordonnance</th>
                                      </>
                                    )}
                                    {dbmsSelectedTable === 'utilisateurs' && (
                                      <>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider font-mono">id (PK)</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">username</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">prenom / nom</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">email</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">role</th>
                                        <th className="px-4 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">actif</th>
                                      </>
                                    )}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-[11px] text-slate-700">
                                  {/* Render rows conditionally based on selected table */}
                                  {dbmsSelectedTable === 'patients' && patients.length === 0 && (
                                    <tr><td colSpan={7} className="text-center py-6 text-slate-400 font-medium bg-slate-50/50">La table 'patients' est actuellement vide. Saisissez des patients dans l'onglet "Patients" pour la peupler.</td></tr>
                                  )}
                                  {dbmsSelectedTable === 'patients' && patients.map(p => (
                                    <tr key={p.id} className="hover:bg-slate-50">
                                      <td className="px-4 py-2 font-mono text-slate-500 font-bold">{p.id}</td>
                                      <td className="px-4 py-2 font-bold text-slate-900">{p.nom} {p.postnom}</td>
                                      <td className="px-4 py-2 font-medium">{p.prenom}</td>
                                      <td className="px-4 py-2"><span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${p.sexe === 'M' ? 'bg-blue-50 text-blue-600' : 'bg-pink-50 text-pink-600'}`}>{p.sexe}</span></td>
                                      <td className="px-4 py-2 font-mono">{p.date_naissance}</td>
                                      <td className="px-4 py-2 font-mono font-medium">{p.telephone}</td>
                                      <td className="px-4 py-2 truncate max-w-xs">{p.adresse}</td>
                                    </tr>
                                  ))}

                                  {dbmsSelectedTable === 'medecins' && medecins.length === 0 && (
                                    <tr><td colSpan={5} className="text-center py-6 text-slate-400 font-medium bg-slate-50/50">La table 'medecins' est actuellement vide. Saisissez des médecins dans l'onglet "Médecins".</td></tr>
                                  )}
                                  {dbmsSelectedTable === 'medecins' && medecins.map(m => (
                                    <tr key={m.id} className="hover:bg-slate-50">
                                      <td className="px-4 py-2 font-mono text-slate-500 font-bold">{m.id}</td>
                                      <td className="px-4 py-2 font-bold text-slate-900">{m.nom} {m.postnom}</td>
                                      <td className="px-4 py-2 font-medium">{m.prenom}</td>
                                      <td className="px-4 py-2"><span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full font-bold">{m.specialite}</span></td>
                                      <td className="px-4 py-2 font-mono font-medium">{m.telephone}</td>
                                    </tr>
                                  ))}

                                  {dbmsSelectedTable === 'chambres' && chambres.length === 0 && (
                                    <tr><td colSpan={3} className="text-center py-6 text-slate-400 font-medium bg-slate-50/50">La table 'chambres' est actuellement vide. Définissez des lits dans l'onglet "Chambres".</td></tr>
                                  )}
                                  {dbmsSelectedTable === 'chambres' && chambres.map(c => (
                                    <tr key={c.id} className="hover:bg-slate-50">
                                      <td className="px-4 py-2 font-mono text-slate-500 font-bold">{c.id}</td>
                                      <td className="px-4 py-2 font-bold text-slate-900">Chambre N°{c.numero_chambre}</td>
                                      <td className="px-4 py-2 font-mono font-bold text-slate-600">{c.capacite} lits autorisés</td>
                                    </tr>
                                  ))}

                                  {dbmsSelectedTable === 'hospitalisations' && hospitalisations.length === 0 && (
                                    <tr><td colSpan={7} className="text-center py-6 text-slate-400 font-medium bg-slate-50/50">La table 'hospitalisations' est actuellement vide. Admettez un patient dans l'onglet "Hospitalisations".</td></tr>
                                  )}
                                  {dbmsSelectedTable === 'hospitalisations' && hospitalisations.map(h => (
                                    <tr key={h.id} className="hover:bg-slate-50">
                                      <td className="px-4 py-2 font-mono text-slate-500 font-bold">{h.id}</td>
                                      <td className="px-4 py-2 font-mono font-semibold text-blue-600">ID Patient: {h.patient_id}</td>
                                      <td className="px-4 py-2 font-mono font-semibold text-indigo-600">ID Médecin: {h.medecin_id}</td>
                                      <td className="px-4 py-2 font-mono font-semibold text-emerald-600">ID Chambre: {h.chambre_id}</td>
                                      <td className="px-4 py-2 font-mono">{h.date_entree.replace('T', ' ')}</td>
                                      <td className="px-4 py-2 font-mono">{h.date_sortie ? h.date_sortie.replace('T', ' ') : <span className="text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded text-[10px]">ACTIVE (En cours)</span>}</td>
                                      <td className="px-4 py-2 truncate max-w-xs">{h.motif}</td>
                                    </tr>
                                  ))}

                                  {dbmsSelectedTable === 'traitements' && traitements.length === 0 && (
                                    <tr><td colSpan={4} className="text-center py-6 text-slate-400 font-medium bg-slate-50/50">La table 'traitements' est actuellement vide. Administrez des soins dans l'onglet "Traitements".</td></tr>
                                  )}
                                  {dbmsSelectedTable === 'traitements' && traitements.map(t => (
                                    <tr key={t.id} className="hover:bg-slate-50">
                                      <td className="px-4 py-2 font-mono text-slate-500 font-bold">{t.id}</td>
                                      <td className="px-4 py-2 font-mono font-semibold text-amber-600">ID Hospit: {t.hospitalisation_id}</td>
                                      <td className="px-4 py-2 font-mono">{t.date_traitement.replace('T', ' ')}</td>
                                      <td className="px-4 py-2 truncate max-w-md font-medium text-slate-800">{t.description}</td>
                                    </tr>
                                  ))}

                                  {dbmsSelectedTable === 'utilisateurs' && utilisateurs.map(u => (
                                    <tr key={u.id} className="hover:bg-slate-50">
                                      <td className="px-4 py-2 font-mono text-slate-500 font-bold">{u.id}</td>
                                      <td className="px-4 py-2 font-mono font-bold text-slate-800">@{u.username}</td>
                                      <td className="px-4 py-2 font-medium">{u.first_name || ''} {u.last_name || ''}</td>
                                      <td className="px-4 py-2 font-mono">{u.email}</td>
                                      <td className="px-4 py-2"><span className={`px-2 py-0.5 rounded-full font-extrabold text-[9px] ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700'}`}>{u.role}</span></td>
                                      <td className="px-4 py-2"><span className={`inline-block w-2.5 h-2.5 rounded-full ${u.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`}></span></td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* SUB-TAB 3: SQL PLAYGROUND / CONSOLE */}
                      {dbmsActiveTab === 'sql' && (
                        <div className="space-y-4">
                          <div className="p-4 bg-slate-900 rounded-xl border border-slate-950">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-[10px] font-bold uppercase text-slate-400 font-mono tracking-wider flex items-center gap-1.5">
                                <Terminal className="w-3.5 h-3.5 text-blue-400 animate-pulse" /> Console SQL Interactive (Lecture Uniquement)
                              </span>
                              <span className="text-[9px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">SQLite-Simul v1.4</span>
                            </div>

                            <textarea
                              value={dbmsSqlQuery}
                              onChange={(e) => setDbmsSqlQuery(e.target.value)}
                              rows={3}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono text-xs text-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500 leading-relaxed resize-none"
                              placeholder="SELECT * FROM patients WHERE sexe = 'M';"
                            ></textarea>

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-3 pt-3 border-t border-slate-800">
                              <div className="flex flex-wrap gap-1.5">
                                <span className="text-[9px] font-bold text-slate-400 self-center mr-1">Exemples rapides :</span>
                                <button
                                  onClick={() => { setDbmsSqlQuery("SELECT * FROM patients"); handleExecuteSql("SELECT * FROM patients"); }}
                                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] font-mono font-bold text-slate-300 rounded border border-slate-700 transition"
                                >
                                  Tous les patients
                                </button>
                                <button
                                  onClick={() => { setDbmsSqlQuery("SELECT * FROM chambres WHERE capacite = 2"); handleExecuteSql("SELECT * FROM chambres WHERE capacite = 2"); }}
                                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] font-mono font-bold text-slate-300 rounded border border-slate-700 transition"
                                >
                                  Chambres à 2 lits
                                </button>
                                <button
                                  onClick={() => { setDbmsSqlQuery("SELECT * FROM patients JOIN hospitalisations"); handleExecuteSql("SELECT * FROM patients JOIN hospitalisations"); }}
                                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] font-mono font-bold text-slate-300 rounded border border-slate-700 transition flex items-center gap-1"
                                >
                                  <Link className="w-2.5 h-2.5 text-amber-400" /> JOIN Patients & admissions
                                </button>
                                <button
                                  onClick={() => { setDbmsSqlQuery("SELECT * FROM traitements JOIN hospitalisations"); handleExecuteSql("SELECT * FROM traitements JOIN hospitalisations"); }}
                                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] font-mono font-bold text-slate-300 rounded border border-slate-700 transition flex items-center gap-1"
                                >
                                  <Link className="w-2.5 h-2.5 text-pink-400" /> JOIN Traitements & admissions
                                </button>
                              </div>

                              <button
                                onClick={() => handleExecuteSql(dbmsSqlQuery)}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5"
                              >
                                <Terminal className="w-3.5 h-3.5" /> Exécuter l'instruction SQL
                              </button>
                            </div>
                          </div>

                          {/* Error box */}
                          {dbmsSqlError && (
                            <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-xs flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                              <div className="space-y-0.5">
                                <div className="font-bold uppercase tracking-wider text-[10px] text-rose-900">Erreur de syntaxe SGBD</div>
                                <p className="font-medium">{dbmsSqlError}</p>
                              </div>
                            </div>
                          )}

                          {/* SQL Execution Results Grid */}
                          {dbmsSqlResult && (
                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 font-mono">
                                <span>RÉSULTAT DU JEU D'ENREGISTREMENTS</span>
                                <span>{dbmsSqlResult.length} lignes renvoyées en 0.0017s</span>
                              </div>

                              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
                                <div className="overflow-x-auto max-h-[300px]">
                                  <table className="w-full text-left border-collapse">
                                    <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                                      <tr>
                                        {dbmsSqlResult.length > 0 && Object.keys(dbmsSqlResult[0]).map((key) => (
                                          <th key={key} className="px-4 py-2 text-[10px] font-black text-slate-500 uppercase tracking-wider font-mono bg-slate-50">{key}</th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-[11px] text-slate-700 font-mono">
                                      {dbmsSqlResult.length === 0 ? (
                                        <tr>
                                          <td className="text-center py-6 text-slate-400 font-medium bg-slate-50/50">Instruction exécutée avec succès. Aucune ligne ne correspond aux critères de filtrage.</td>
                                        </tr>
                                      ) : (
                                        dbmsSqlResult.map((row, i) => (
                                          <tr key={i} className="hover:bg-slate-50">
                                            {Object.values(row).map((val: any, j) => (
                                              <td key={j} className="px-4 py-2 truncate max-w-xs">
                                                {typeof val === 'boolean' ? (val ? 'TRUE' : 'FALSE') : val === null || val === undefined ? 'NULL' : String(val)}
                                              </td>
                                            ))}
                                          </tr>
                                        ))
                                      )}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ADDITIONAL EXPLANATORY CARD */}
                  <div className="bg-slate-900 text-slate-100 p-6 rounded-xl border border-slate-950 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <Lock className="w-4 h-4 text-emerald-400" /> Sécurité & Persistance Locale
                      </h4>
                      <p className="text-xs text-slate-400 max-w-2xl leading-relaxed font-normal">
                        Toutes les opérations s'exécutent en temps réel et sont persistées de manière sécurisée dans le stockage local (<code>localStorage</code>) du navigateur web. Pour effacer définitivement toute trace physique sans laisser de sessions ouvertes, vous pouvez utiliser les modules ci-dessus ou vous déconnecter du portail.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setConfirmModal({
                          isOpen: true,
                          title: "Remise à zéro totale de l'application",
                          message: "Voulez-vous réinitialiser TOUT le stockage local de l'application (données cliniques, comptes et sessions de connexion) ? Vous serez déconnecté et l'application sera rechargée.",
                          variant: "danger",
                          onConfirm: () => {
                            localStorage.clear();
                            window.location.reload();
                          }
                        });
                      }}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2 rounded-lg text-xs font-semibold transition shrink-0"
                    >
                      Remise à zéro totale (localStorage)
                    </button>
                  </div>
                </div>
              )}

              {/* COLLECTION LAYOUTS FOR ALL OTHER TABS (TABLE CARDS) */}
              {activeTab !== 'dashboard' && activeTab !== 'database' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col flex-1 min-h-0 overflow-hidden">
                  
                  {/* Table title and actions */}
                  <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
                    <h3 className="font-bold text-slate-800 text-sm">
                      {activeTab === 'patients' && 'Dossiers Patients actifs'}
                      {activeTab === 'medecins' && 'Registre des Praticiens'}
                      {activeTab === 'chambres' && 'Capacités Chambres'}
                      {activeTab === 'hospitalisations' && 'Admissions et Hospitalisations'}
                      {activeTab === 'traitements' && 'Traitements administrés'}
                      {activeTab === 'utilisateurs' && 'Comptes utilisateur du personnel'}
                    </h3>

                    {/* List filter action buttons */}
                    <div className="flex gap-2">
                      {activeTab === 'patients' && (
                        <select
                          value={genderFilter}
                          onChange={(e) => { setGenderFilter(e.target.value); setCurrentPage(1); }}
                          className="px-2.5 py-1 text-xs border border-slate-200 rounded-md bg-white hover:bg-slate-50 transition font-medium"
                        >
                          <option value="">Tous les sexes</option>
                          <option value="M">Masculin (M)</option>
                          <option value="F">Féminin (F)</option>
                        </select>
                      )}

                      {activeTab === 'chambres' && (
                        <select
                          value={chambreDispoFilter}
                          onChange={(e) => { setChambreDispoFilter(e.target.value); setCurrentPage(1); }}
                          className="px-2.5 py-1 text-xs border border-slate-200 rounded-md bg-white hover:bg-slate-50 transition font-medium"
                        >
                          <option value="">Toutes les chambres</option>
                          <option value="disponible">Libres (Lits disponibles)</option>
                          <option value="pleine">Pleines (Saturées)</option>
                        </select>
                      )}

                      {activeTab === 'hospitalisations' && (
                        <select
                          value={hospStatusFilter}
                          onChange={(e) => { setHospStatusFilter(e.target.value); setCurrentPage(1); }}
                          className="px-2.5 py-1 text-xs border border-slate-200 rounded-md bg-white hover:bg-slate-50 transition font-medium"
                        >
                          <option value="">Tous les statuts</option>
                          <option value="active">Actives (Toujours hospitalisés)</option>
                          <option value="terminee">Archivées (Sorties enregistrées)</option>
                        </select>
                      )}

                      <button 
                        onClick={() => triggerToast("Exportation simulée au format CSV réussie.", "success")}
                        className="px-3 py-1 text-xs border border-slate-200 rounded-md hover:bg-slate-50 transition font-semibold"
                      >
                        Exporter CSV
                      </button>
                    </div>
                  </div>

                  {/* Main Table Viewer */}
                  <div className="flex-1 overflow-auto min-h-0">
                    
                    {/* TAB: PATIENTS */}
                    {activeTab === 'patients' && (
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50/50 border-b border-slate-100">
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Patient ID</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Nom Complet</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Sexe</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Naissance</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Téléphone</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Adresse</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {paginatedData.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="px-6 py-10 text-center text-slate-400 font-medium">Aucun patient correspondant à la recherche.</td>
                            </tr>
                          ) : (
                            paginatedData.map((pat: Patient) => (
                              <tr key={pat.id} className="hover:bg-slate-50/80 transition-colors">
                                <td className="px-6 py-4 text-xs font-mono text-slate-400">#PT-{pat.id.toString().padStart(4, '0')}</td>
                                <td className="px-6 py-4 text-xs font-bold text-slate-900">{pat.nom} {pat.postnom} {pat.prenom}</td>
                                <td className="px-6 py-4">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    pat.sexe === 'M' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'
                                  }`}>
                                    {pat.sexe === 'M' ? 'MASCULIN' : 'FÉMININ'}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-xs text-slate-600">{new Date(pat.date_naissance).toLocaleDateString('fr-FR')}</td>
                                <td className="px-6 py-4 text-xs text-slate-600 font-semibold">{pat.telephone}</td>
                                <td className="px-6 py-4 text-xs text-slate-500 max-w-xs truncate">{pat.adresse}</td>
                                <td className="px-6 py-4 text-xs text-right">
                                  <div className="flex justify-end gap-2">
                                    <button onClick={() => openModal('edit', pat)} className="p-1 hover:bg-slate-100 text-slate-500 hover:text-blue-600 rounded">
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    {currentUser.role === 'ADMIN' ? (
                                      <button onClick={() => openModal('delete', pat)} className="p-1 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded">
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    ) : (
                                      <span className="p-1 text-slate-200" title="ADMIN uniquement"><Lock className="w-3.5 h-3.5" /></span>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    )}

                    {/* TAB: MEDECINS */}
                    {activeTab === 'medecins' && (
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50/50 border-b border-slate-100">
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">ID Médecin</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Praticien</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Spécialité</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Téléphone</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {paginatedData.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="px-6 py-10 text-center text-slate-400 font-medium">Aucun médecin enregistré.</td>
                            </tr>
                          ) : (
                            paginatedData.map((med: Medecin) => (
                              <tr key={med.id} className="hover:bg-slate-50/80 transition-colors">
                                <td className="px-6 py-4 text-xs font-mono text-slate-400">#MED-{med.id.toString().padStart(4, '0')}</td>
                                <td className="px-6 py-4 text-xs font-bold text-slate-900">Dr. {med.nom} {med.postnom} {med.prenom}</td>
                                <td className="px-6 py-4">
                                  <span className="px-2 py-1 rounded bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-100 uppercase">
                                    {med.specialite}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-xs text-slate-600 font-semibold">{med.telephone}</td>
                                <td className="px-6 py-4 text-xs text-right">
                                  {currentUser.role === 'ADMIN' ? (
                                    <div className="flex justify-end gap-2">
                                      <button onClick={() => openModal('edit', med)} className="p-1 hover:bg-slate-100 text-slate-500 hover:text-blue-600 rounded">
                                        <Edit2 className="w-3.5 h-3.5" />
                                      </button>
                                      <button onClick={() => openModal('delete', med)} className="p-1 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded">
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-slate-300 font-semibold text-xs flex justify-end gap-1 items-center pr-2"><Lock className="w-3.5 h-3.5" /> Lecture seule</span>
                                  )}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    )}

                    {/* TAB: CHAMBRES */}
                    {activeTab === 'chambres' && (
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50/50 border-b border-slate-100">
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Chambre</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Capacité (Lits)</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Occupation</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Statut</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {paginatedData.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="px-6 py-10 text-center text-slate-400 font-medium">Aucune chambre trouvée.</td>
                            </tr>
                          ) : (
                            paginatedData.map((ch: Chambre) => {
                              const active = getRoomActiveHospCount(ch.id);
                              const remains = ch.capacite - active;
                              return (
                                <tr key={ch.id} className="hover:bg-slate-50/80 transition-colors">
                                  <td className="px-6 py-4 text-xs font-bold text-slate-900 font-mono">Chambre {ch.numero_chambre}</td>
                                  <td className="px-6 py-4 text-xs text-slate-600 font-semibold">{ch.capacite} lits</td>
                                  <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                      <div className="w-24 bg-slate-100 rounded-full h-2 overflow-hidden">
                                        <div 
                                          className={`h-full rounded-full ${active >= ch.capacite ? 'bg-amber-500' : 'bg-blue-600'}`} 
                                          style={{ width: `${(active / ch.capacite) * 100}%` }}
                                        ></div>
                                      </div>
                                      <span className="text-xs font-bold text-slate-700">{active} / {ch.capacite} lits</span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4">
                                    {active >= ch.capacite ? (
                                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">PLEINE</span>
                                    ) : (
                                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">{remains} DISPONIBLE(S)</span>
                                    )}
                                  </td>
                                  <td className="px-6 py-4 text-xs text-right">
                                    {currentUser.role === 'ADMIN' ? (
                                      <div className="flex justify-end gap-2">
                                        <button onClick={() => openModal('edit', ch)} className="p-1 hover:bg-slate-100 text-slate-500 hover:text-blue-600 rounded">
                                          <Edit2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button onClick={() => openModal('delete', ch)} className="p-1 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded">
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    ) : (
                                      <span className="text-slate-300 font-semibold text-xs flex justify-end gap-1 items-center pr-2"><Lock className="w-3.5 h-3.5" /> Lecture seule</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    )}

                    {/* TAB: HOSPITALISATIONS */}
                    {activeTab === 'hospitalisations' && (
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50/50 border-b border-slate-100">
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Patient</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Médecin Référent</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Chambre</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Admission</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Motif Clinique</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Statut</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {paginatedData.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="px-6 py-10 text-center text-slate-400 font-medium">Aucune hospitalisation correspondante.</td>
                            </tr>
                          ) : (
                            paginatedData.map((hosp: Hospitalisation) => {
                              const pat = patients.find(p => p.id === hosp.patient_id);
                              const med = medecins.find(m => m.id === hosp.medecin_id);
                              const ch = chambres.find(c => c.id === hosp.chambre_id);
                              const active = hosp.date_sortie === null;
                              return (
                                <tr key={hosp.id} className="hover:bg-slate-50/80 transition-colors">
                                  <td className="px-6 py-4">
                                    <div className="text-xs font-bold text-slate-900">{pat ? `${pat.nom} ${pat.postnom} ${pat.prenom}` : 'Inconnu'}</div>
                                    <div className="text-[10px] text-slate-400">ID: #PT-{pat?.id.toString().padStart(4, '0')}</div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="text-xs font-semibold text-slate-800">Dr. {med?.nom}</div>
                                    <div className="text-[10px] text-slate-400">{med?.specialite}</div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <span className="text-xs text-slate-600 font-mono font-bold">Ch. {ch?.numero_chambre}</span>
                                  </td>
                                  <td className="px-6 py-4 text-xs text-slate-600">
                                    <div>{new Date(hosp.date_entree).toLocaleDateString('fr-FR')}</div>
                                    {hosp.date_sortie && <div className="text-[10px] text-slate-400 mt-0.5">Sortie: {new Date(hosp.date_sortie).toLocaleDateString('fr-FR')}</div>}
                                  </td>
                                  <td className="px-6 py-4 text-xs text-slate-500 max-w-xs truncate" title={hosp.motif}>{hosp.motif}</td>
                                  <td className="px-6 py-4">
                                    {active ? (
                                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">STABLE</span>
                                    ) : (
                                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">SORTI</span>
                                    )}
                                  </td>
                                  <td className="px-6 py-4 text-xs text-right">
                                    <div className="flex justify-end gap-2">
                                      <button onClick={() => openModal('edit', hosp)} className="p-1 hover:bg-slate-100 text-slate-500 hover:text-blue-600 rounded">
                                        <Edit2 className="w-3.5 h-3.5" />
                                      </button>
                                      {currentUser.role === 'ADMIN' ? (
                                        <button onClick={() => openModal('delete', hosp)} className="p-1 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded">
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      ) : null}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    )}

                    {/* TAB: TRAITEMENTS */}
                    {activeTab === 'traitements' && (
                      <div className="p-6 space-y-4">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Registre des soins et ordonnances</h4>
                          <button onClick={() => openModal('create')} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold shadow-sm transition">
                            + Administrer Soin
                          </button>
                        </div>
                        {paginatedData.length === 0 ? (
                          <div className="text-center p-8 text-slate-400 font-medium">Aucun soin enregistré.</div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {paginatedData.map((t: Traitement) => {
                              const hosp = hospitalisations.find(h => h.id === t.hospitalisation_id);
                              const patient = hosp ? patients.find(p => p.id === hosp.patient_id) : null;
                              const ch = hosp ? chambres.find(c => c.id === hosp.chambre_id) : null;
                              return (
                                <div key={t.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl shadow-xs relative flex flex-col justify-between">
                                  <div>
                                    <div className="flex justify-between items-start mb-2">
                                      <span className="text-xs font-extrabold text-blue-700 flex items-center gap-1">
                                        <Activity className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                        {patient ? `${patient.nom} ${patient.prenom}` : 'Soin patient'}
                                      </span>
                                      <span className="text-[10px] font-mono text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded-md flex items-center gap-1 shadow-2xs">
                                        <Clock className="w-3 h-3 text-slate-400" />
                                        {new Date(t.date_traitement).toLocaleDateString('fr-FR')}
                                      </span>
                                    </div>
                                    <p className="text-xs text-slate-700 leading-relaxed font-semibold bg-white p-3 rounded-lg border border-slate-200/60 shadow-xs mb-3">
                                      {t.description}
                                    </p>
                                  </div>
                                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold border-t border-slate-100 pt-2.5">
                                    <span>Chambre N°{ch?.numero_chambre}</span>
                                    <div className="flex gap-2.5">
                                      <button onClick={() => openModal('edit', t)} className="text-blue-600 hover:underline">Modifier</button>
                                      {currentUser.role === 'ADMIN' && (
                                        <button onClick={() => openModal('delete', t)} className="text-rose-600 hover:underline">Supprimer</button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {/* TAB: PERSONNEL (ADMIN ONLY) */}
                    {activeTab === 'utilisateurs' && (
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50/50 border-b border-slate-100">
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Identifiant</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Prénom & Nom</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">E-mail</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Rôle</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase">Statut</th>
                            <th className="px-6 py-3.5 text-[10px] font-bold text-slate-500 uppercase text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {paginatedData.map((user: Utilisateur) => (
                            <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="px-6 py-4 text-xs font-mono font-bold text-slate-900">{user.username}</td>
                              <td className="px-6 py-4 text-xs font-bold text-slate-800">{user.first_name || ''} {user.last_name || ''}</td>
                              <td className="px-6 py-4 text-xs text-slate-500">{user.email}</td>
                              <td className="px-6 py-4">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  user.role === 'ADMIN' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-blue-50 text-blue-700 border border-blue-100'
                                }`}>
                                  {user.role}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                {user.is_active ? (
                                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">ACTIF</span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded bg-slate-50 text-slate-400 text-[10px] font-bold border border-slate-200">DÉSACTIVÉ</span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-xs text-right">
                                <div className="flex justify-end gap-2">
                                  <button onClick={() => openModal('edit', user)} className="p-1 hover:bg-slate-100 text-slate-500 hover:text-blue-600 rounded">
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button 
                                    onClick={() => openModal('delete', user)} 
                                    className="p-1 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded disabled:opacity-30"
                                    disabled={user.id === currentUser.id}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}

                  </div>

                  {/* TABLE FOOTER WITH PAGINATION */}
                  <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 shrink-0 select-none">
                    <span>Affichage de la page <b>{currentPage}</b> sur <b>{totalPages}</b></span>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                        className="w-8 h-8 flex items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
                      >
                        «
                      </button>
                      <span className="w-8 h-8 flex items-center justify-center rounded border border-blue-600 bg-blue-600 text-white font-bold">{currentPage}</span>
                      <button 
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                        className="w-8 h-8 flex items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
                      >
                        »
                      </button>
                    </div>
                  </div>

                </div>
              )}

            </div>

            {/* MAIN WORKSPACE FOOTER */}
            <footer className="h-10 bg-white border-t border-slate-200 px-8 flex justify-between items-center text-[10px] text-slate-400 shrink-0 font-medium">
              <div>© 2026 HospitCare Services. Propulsé par React & Tailwind CSS.</div>
              <div className="flex gap-4">
                <span>Système de gestion d'occupation des lits</span>
                <span>•</span>
                <span>Pagination : 10 lignes par table</span>
              </div>
            </footer>

          </main>
        </React.Fragment>
      )}

      {/* DETAILED CRUD CREATION / EDITION MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md p-6 overflow-hidden flex flex-col max-h-[90vh]"
            >
              
              {/* MODAL HEADER */}
              <div className="flex justify-between items-center pb-4 border-b border-slate-100 shrink-0">
                <h3 className="text-sm font-bold text-slate-950 uppercase tracking-wider">
                  {modalType === 'delete' ? 'Confirmation de suppression' : modalType === 'create' ? 'Ajouter une fiche' : 'Modifier les informations'}
                </h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 font-bold text-lg"
                >
                  ×
                </button>
              </div>

              {/* MODAL BODY FORM */}
              <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
                {modalType === 'delete' ? (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                      Êtes-vous sûr de vouloir supprimer définitivement cette fiche ? Cette opération est irréversible et sera enregistrée dans les logs d'audit.
                    </p>
                    <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl text-rose-800 text-[10px] font-bold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 animate-bounce" />
                      <span>Attention : Supprimer un médecin ou un patient supprimera ses hospitalisations reliées !</span>
                    </div>
                  </div>
                ) : (
                  <React.Fragment>
                    {/* CUSTOM FIELDS DEPENDING ON ACTIVE TAB */}
                    {activeTab === 'patients' && (
                      <div className="space-y-3.5">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Nom</label>
                            <input
                              required
                              type="text"
                              value={targetItem.nom || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, nom: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Postnom</label>
                            <input
                              required
                              type="text"
                              value={targetItem.postnom || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, postnom: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Prénom</label>
                            <input
                              required
                              type="text"
                              value={targetItem.prenom || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, prenom: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Sexe</label>
                            <select
                              value={targetItem.sexe || 'M'}
                              onChange={(e) => setTargetItem({ ...targetItem, sexe: e.target.value as any })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white"
                            >
                              <option value="M">Masculin</option>
                              <option value="F">Féminin</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Date de Naissance</label>
                          <input
                            required
                            type="date"
                            value={targetItem.date_naissance || ''}
                            onChange={(e) => setTargetItem({ ...targetItem, date_naissance: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Téléphone</label>
                          <input
                            required
                            type="text"
                            value={targetItem.telephone || ''}
                            onChange={(e) => setTargetItem({ ...targetItem, telephone: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Adresse de résidence</label>
                          <textarea
                            required
                            rows={2}
                            value={targetItem.adresse || ''}
                            onChange={(e) => setTargetItem({ ...targetItem, adresse: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white"
                          ></textarea>
                        </div>
                      </div>
                    )}

                    {activeTab === 'medecins' && (
                      <div className="space-y-3.5">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Nom</label>
                            <input
                              required
                              type="text"
                              value={targetItem.nom || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, nom: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Postnom</label>
                            <input
                              required
                              type="text"
                              value={targetItem.postnom || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, postnom: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Prénom</label>
                            <input
                              required
                              type="text"
                              value={targetItem.prenom || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, prenom: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Spécialité médicale</label>
                            <input
                              required
                              type="text"
                              placeholder="Ex: Cardiologie"
                              value={targetItem.specialite || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, specialite: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Téléphone de garde</label>
                          <input
                            required
                            type="text"
                            value={targetItem.telephone || ''}
                            onChange={(e) => setTargetItem({ ...targetItem, telephone: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                          />
                        </div>
                      </div>
                    )}

                    {activeTab === 'chambres' && (
                      <div className="space-y-3.5">
                        <div>
                          <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Numéro de Chambre</label>
                          <input
                            required
                            type="text"
                            placeholder="Ex: 105"
                            value={targetItem.numero_chambre || ''}
                            onChange={(e) => setTargetItem({ ...targetItem, numero_chambre: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Capacité maximale (nombre de lits)</label>
                          <input
                            required
                            type="number"
                            min={1}
                            max={6}
                            value={targetItem.capacite || 2}
                            onChange={(e) => setTargetItem({ ...targetItem, capacite: Number(e.target.value) })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                          />
                        </div>
                      </div>
                    )}

                    {activeTab === 'hospitalisations' && (
                      <div className="space-y-3.5">
                        <div>
                          <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">
                            Patient <span className="text-red-500">*</span>
                          </label>
                          <select
                            required
                            value={targetItem.patient_id || ''}
                            onChange={(e) => setTargetItem({ ...targetItem, patient_id: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            disabled={modalType === 'edit'}
                          >
                            <option value="">Sélectionner le patient</option>
                            {patients.map(p => (
                              <option key={p.id} value={p.id}>
                                {p.nom} {p.postnom} {p.prenom}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">
                            Médecin Responsable <span className="text-red-500">*</span>
                          </label>
                          <select
                            required
                            value={targetItem.medecin_id || ''}
                            onChange={(e) => setTargetItem({ ...targetItem, medecin_id: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                          >
                            <option value="">Sélectionner le médecin</option>
                            {medecins.map(m => (
                              <option key={m.id} value={m.id}>
                                Dr. {m.nom} {m.postnom} {m.prenom} ({m.specialite})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">
                            Chambre d'hospitalisation <span className="text-red-500">*</span>
                          </label>
                          <select
                            required
                            value={targetItem.chambre_id || ''}
                            onChange={(e) => setTargetItem({ ...targetItem, chambre_id: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                          >
                            <option value="">Sélectionner la chambre</option>
                            {chambres.map(c => {
                              const occupied = getRoomActiveHospCount(c.id);
                              const isFullRoom = occupied >= c.capacite && Number(targetItem.chambre_id) !== c.id;
                              return (
                                <option key={c.id} value={c.id} disabled={isFullRoom}>
                                  Chambre N°{c.numero_chambre} (Occupés: {occupied}/{c.capacite}) {isFullRoom ? '[PLEINE]' : ''}
                                </option>
                              );
                            })}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Date d'Entrée</label>
                            <input
                              required
                              type="datetime-local"
                              value={targetItem.date_entree || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, date_entree: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Date de Sortie</label>
                            <input
                              type="datetime-local"
                              value={targetItem.date_sortie || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, date_sortie: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Motif Clinique</label>
                          <textarea
                            required
                            rows={3}
                            value={targetItem.motif || ''}
                            onChange={(e) => setTargetItem({ ...targetItem, motif: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                          ></textarea>
                        </div>
                      </div>
                    )}

                    {activeTab === 'traitements' && (
                      <div className="space-y-3.5">
                        <div>
                          <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Hospitalisation Active</label>
                          {hospitalisations.filter(h => !h.date_sortie).length === 0 ? (
                            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl flex items-start gap-2 leading-relaxed">
                              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                              <span>Aucune hospitalisation active n'est en cours. Veuillez d'abord admettre un patient (onglet <strong>Hospitalisations</strong>) pour pouvoir lui administrer des soins.</span>
                            </div>
                          ) : (
                            <select
                              required
                              value={targetItem.hospitalisation_id || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, hospitalisation_id: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            >
                              <option value="">Sélectionner l'hospitalisation active</option>
                              {hospitalisations.filter(h => !h.date_sortie).map(h => {
                                const pat = patients.find(p => p.id === h.patient_id);
                                const ch = chambres.find(c => c.id === h.chambre_id);
                                return (
                                  <option key={h.id} value={h.id}>
                                    Hosp. de {pat?.nom} {pat?.prenom} (N°{ch?.numero_chambre})
                                  </option>
                                );
                              })}
                            </select>
                          )}
                        </div>

                        <div>
                          <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Date et Heure</label>
                          <input
                            required
                            type="datetime-local"
                            value={targetItem.date_traitement || ''}
                            onChange={(e) => setTargetItem({ ...targetItem, date_traitement: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Description clinique / Ordonnance</label>
                          <textarea
                            required
                            rows={4}
                            placeholder="Saisir les doses, observations cliniques et médicaments..."
                            value={targetItem.description || ''}
                            onChange={(e) => setTargetItem({ ...targetItem, description: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                          ></textarea>
                        </div>
                      </div>
                    )}

                    {activeTab === 'utilisateurs' && (
                      <div className="space-y-3.5">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Username</label>
                            <input
                              required
                              type="text"
                              value={targetItem.username || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, username: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">E-mail</label>
                            <input
                              required
                              type="email"
                              value={targetItem.email || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, email: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Nom</label>
                            <input
                              required
                              type="text"
                              value={targetItem.last_name || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, last_name: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Prénom</label>
                            <input
                              required
                              type="text"
                              value={targetItem.first_name || ''}
                              onChange={(e) => setTargetItem({ ...targetItem, first_name: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Rôle</label>
                            <select
                              value={targetItem.role || 'INFIRMIER'}
                              onChange={(e) => setTargetItem({ ...targetItem, role: e.target.value as Role })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            >
                              <option value="INFIRMIER">Infirmier</option>
                              <option value="ADMIN">Administrateur</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[9px] font-black uppercase text-slate-500 mb-1">Statut</label>
                            <select
                              value={targetItem.is_active ? "true" : "false"}
                              onChange={(e) => setTargetItem({ ...targetItem, is_active: e.target.value === "true" })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                            >
                              <option value="true">Actif</option>
                              <option value="false">Désactivé</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                )}
              </form>

              {/* MODAL FOOTER */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleFormSubmit}
                  className={`px-5 py-2 text-white text-xs font-semibold rounded-lg transition shadow-xs ${
                    modalType === 'delete' 
                      ? 'bg-rose-600 hover:bg-rose-700' 
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {modalType === 'delete' ? 'Supprimer' : 'Confirmer'}
                </button>
              </div>

            </motion.div>
          </div>
        )}

        {/* CUSTOM IN-REACTIVE CONFIRMATION DIALOG MODAL */}
        {confirmModal && confirmModal.isOpen && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-[100] animate-fade-in">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 overflow-hidden flex flex-col"
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl shrink-0 ${
                  confirmModal.variant === 'danger' 
                    ? 'bg-rose-50 text-rose-600 border border-rose-100' 
                    : confirmModal.variant === 'warning'
                    ? 'bg-amber-50 text-amber-600 border border-amber-100'
                    : 'bg-blue-50 text-blue-600 border border-blue-100'
                }`}>
                  {confirmModal.variant === 'danger' ? (
                    <Trash2 className="w-5 h-5" />
                  ) : confirmModal.variant === 'warning' ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : (
                    <Info className="w-5 h-5" />
                  )}
                </div>
                <div className="space-y-1.5 flex-1">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    {confirmModal.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                    {confirmModal.message}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmModal(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={() => {
                    confirmModal.onConfirm();
                    setConfirmModal(null);
                  }}
                  className={`px-5 py-2 text-white text-xs font-bold rounded-lg transition shadow-sm ${
                    confirmModal.variant === 'danger' 
                      ? 'bg-rose-600 hover:bg-rose-700' 
                      : confirmModal.variant === 'warning'
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  Confirmer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );

  // Helper to render Pagination links (fallback/internal)
  function renderPagination() {
    return (
      <div className="p-4 bg-slate-50/50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 select-none">
        <span>Page <b>{currentPage}</b> sur <b>{totalPages}</b></span>
        <div className="flex gap-1.5">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }
}
