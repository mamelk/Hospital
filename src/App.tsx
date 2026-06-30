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
  UserPlus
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
      triggerToast(`Ravi de vous revoir, ${foundUser.first_name} !`, 'success');
      setActiveTab('dashboard');
    } else {
      setLoginError("Nom d'utilisateur incorrect ou compte désactivé. Essayez de créer un compte ou utilisez 'admin_marc'.");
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

  // Staff (Utilisateurs) Filter & Search (Admin-only)
  const filteredUtilisateurs = useMemo(() => {
    let result = [...utilisateurs];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        u => u.username.toLowerCase().includes(q) ||
             u.email.toLowerCase().includes(q) ||
             u.first_name.toLowerCase().includes(q) ||
             u.last_name.toLowerCase().includes(q)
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
                    {currentUser.first_name.slice(0, 1)}{currentUser.last_name.slice(0, 1)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white truncate">{currentUser.first_name} {currentUser.last_name}</div>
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
                      const admin = utilisateurs.find(u => u.role === 'ADMIN')!;
                      setCurrentUser(admin);
                      triggerToast(`Rôle changé : Connecté en tant que ${admin.first_name} (ADMIN)`, 'info');
                    }}
                    className={`text-[10px] px-2.5 py-1 rounded-md font-bold uppercase tracking-tight transition-all ${
                      currentUser.role === 'ADMIN' 
                        ? 'bg-white text-blue-700 shadow-xs border border-slate-200/50' 
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Admin
                  </button>
                  <button
                    onClick={() => {
                      const nurse = utilisateurs.find(u => u.role === 'INFIRMIER')!;
                      setCurrentUser(nurse);
                      triggerToast(`Rôle changé : Connecté en tant que ${nurse.first_name} (INFIRMIER)`, 'info');
                    }}
                    className={`text-[10px] px-2.5 py-1 rounded-md font-bold uppercase tracking-tight transition-all ${
                      currentUser.role === 'INFIRMIER' 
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
                <div className="space-y-6 flex-1 flex flex-col min-h-0 overflow-y-auto">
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
                              <td className="px-6 py-4 text-xs font-bold text-slate-800">{user.first_name} {user.last_name}</td>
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
                          <select
                            required
                            value={targetItem.hospitalisation_id || ''}
                            onChange={(e) => setTargetItem({ ...targetItem, hospitalisation_id: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                          >
                            <option value="">Sélectionner l'hospitalisation active</option>
                            {hospitalisations.filter(h => h.date_sortie === null).map(h => {
                              const pat = patients.find(p => p.id === h.patient_id);
                              const ch = chambres.find(c => c.id === h.chambre_id);
                              return (
                                <option key={h.id} value={h.id}>
                                  Hosp. de {pat?.nom} {pat?.prenom} (N°{ch?.numero_chambre})
                                </option>
                              );
                            })}
                          </select>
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
