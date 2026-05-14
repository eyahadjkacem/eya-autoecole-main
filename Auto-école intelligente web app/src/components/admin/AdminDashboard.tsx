import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Header } from '../shared/Header';
import { Modal } from '../shared/Modal';
import { StatCard } from '../shared/StatCard';
import { WeeklySchedule } from '../shared/WeeklySchedule';
import {
  Users,
  TrendingUp,
  Clock,
  CheckCircle,
  Car,
  UserCheck,
  DollarSign,
  Plus,
  Upload,
  Edit,
  Trash2,
  FileText,
  Download,
  TrendingDown,
  Calendar,
  Eye,
  XCircle,
  X,
  FileStack,
  Printer,
  RefreshCw,
  Search,
  Archive,
  UserCheck as UserCheckIcon,
  User,
  Mail,
  Phone,
  CreditCard,
  Shield,
  Lock,
  Award,
  UserPlus,
  ChevronDown,
  MapPin
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { eleveService, EleveDTO, inscriptionService } from '../../services/eleveService';
import { documentService, DocumentResponse } from '../../services/documentService';
import { employeService, EmployeDTO } from '../../services/employeService';
import { vehiculeService, VehiculeDTO } from '../../services/vehiculeService';
import { paiementService, PaiementDTO } from '../../services/paiementService';
import { depenseService, DepenseDTO } from '../../services/depenseService';
import { statsService, DashboardStats } from '../../services/statsService';
import { permisService, PermisDTO } from '../../services/permisService';
import { contratService, ContratDTO } from '../../services/contratService';
import { AddEleveModal } from './AddEleveModal';
import { AddEmployeModal } from './AddEmployeModal';
import { AddVehiculeModal } from './AddVehiculeModal';
import { AddPaiementModal } from './AddPaiementModal';
import { AddDepenseModal } from './AddDepenseModal';
import { ViewEleveModal } from './ViewEleveModal';
import { EditEleveModal } from './EditEleveModal';
import { ConfirmArchiveModal } from './ConfirmArchiveModal';
import { ViewEmployeModal } from './ViewEmployeModal';
import { EditEmployeModal } from './EditEmployeModal';
import { ConfirmDeactivateModal } from './ConfirmDeactivateModal';
import { EditVehiculeModal } from './EditVehiculeModal';
import { ConfirmDeleteVehiculeModal } from './ConfirmDeleteVehiculeModal';
import { AddRemboursementModal } from './AddRemboursementModal';
import { MobileEleveCard } from '../mobile/MobileEleveCard';
import { MobileContratCard } from '../mobile/MobileContratCard';
import { MobileEmployeCard } from '../mobile/MobileEmployeCard';
import { MobileVehiculeCard } from '../mobile/MobileVehiculeCard';
import { MobilePaiementCard, MobileDepenseCard } from '../mobile/MobileFinanceCard';
import { MobileWeeklySchedule } from '../mobile/MobileWeeklySchedule';
import { MobileTab } from '../mobile/MobileNavigation';

type TabType = 'dashboard' | 'planning' | 'inscriptions' | 'liste-eleves' | 'contrats' | 'employes' | 'vehicules' | 'finances' | 'releve-compte';

export function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [eleves, setEleves] = useState<EleveDTO[]>([]);
  const [moniteurs, setMoniteurs] = useState<EmployeDTO[]>([]);
  const [showAddEleve, setShowAddEleve] = useState(false);
  const [showAddEmploye, setShowAddEmploye] = useState(false);
  const [selectedEleve, setSelectedEleve] = useState<EleveDTO | null>(null);
  const [showViewEleve, setShowViewEleve] = useState(false);
  const [showEditEleve, setShowEditEleve] = useState(false);
  const [showArchiveEleve, setShowArchiveEleve] = useState(false);
  const [showAddVehicule, setShowAddVehicule] = useState(false);
  const [selectedVehicule, setSelectedVehicule] = useState<VehiculeDTO | null>(null);
  const [showEditVehicule, setShowEditVehicule] = useState(false);
  const [showDeleteVehicule, setShowDeleteVehicule] = useState(false);
  const [showAddPaiement, setShowAddPaiement] = useState(false);
  const [showRemboursement, setShowRemboursement] = useState(false);
  const [selectedEmploye, setSelectedEmploye] = useState<EmployeDTO | null>(null);
  const [showViewEmploye, setShowViewEmploye] = useState(false);
  const [showEditEmploye, setShowEditEmploye] = useState(false);
  const [showDeactivateEmploye, setShowDeactivateEmploye] = useState(false);
  const [formateurs, setFormateurs] = useState<EmployeDTO[]>([]);
  const [secretaires, setSecretaires] = useState<EmployeDTO[]>([]);
  const [vehicules, setVehicules] = useState<VehiculeDTO[]>([]);
  const [paiements, setPaiements] = useState<PaiementDTO[]>([]);
  const [depenses, setDepenses] = useState<DepenseDTO[]>([]);
  const [showAddDepense, setShowAddDepense] = useState(false);
  const [activeFinanceTab, setActiveFinanceTab] = useState<'revenus' | 'depenses'>('revenus');
  const [loading, setLoading] = useState(true);
  const [showArchived, setShowArchived] = useState(false);
  const [showCandidatsDropdown, setShowCandidatsDropdown] = useState(false);
  const [showFinancesDropdown, setShowFinancesDropdown] = useState(false);
  const [showArchivedEleves, setShowArchivedEleves] = useState(false);
  const [filterName, setFilterName] = useState('');
  const [filterCin, setFilterCin] = useState('');

  // Inscription form (from secretary)
  const [inscForm, setInscForm] = useState({ prenom: '', nom: '', cin: '', telephone: '', email: '', dateNaissance: '', adresse: '', login: '', motDePasse: '', moniteurId: '', formateurCodeId: '', permisId: '', tarifConduite: '50', tarifCode: '30', avance: '', dateObtentionPermisB: '', numeroPermisB: '' });
  const [inscLoading, setInscLoading] = useState(false);
  const [permisList, setPermisList] = useState<PermisDTO[]>([]);

  // Contracts management (from secretary)
  const [contrats, setContrats] = useState<ContratDTO[]>([]);
  const [showAddContrat, setShowAddContrat] = useState(false);
  const [contratForm, setContratForm] = useState({ eleveId: '', moniteurId: '', formateurCodeId: '', permisId: '', tarifConduite: '50', tarifCode: '30', dateObtentionPermisB: '', numeroPermisB: '' });
  const [contratLoading, setContratLoading] = useState(false);
  const [showEditContrat, setShowEditContrat] = useState(false);
  const [editingContrat, setEditingContrat] = useState<ContratDTO | null>(null);
  const [editContratForm, setEditContratForm] = useState({ moniteurId: '', formateurCodeId: '', permisId: '', tarifConduite: '', tarifCode: '' });

  // Student editing (matching secretary)
  const [editEleveForm, setEditEleveForm] = useState({ prenom: '', nom: '', cin: '', telephone: '', email: '', dateNaissance: '', adresse: '' });
  const [eleveLoading, setEleveLoading] = useState(false);
  
  // Gestion des documents
  const [selectedEleveIdForDocs, setSelectedEleveIdForDocs] = useState('');
  const [eleveDocuments, setEleveDocuments] = useState<DocumentResponse[]>([]);
  const [docUploading, setDocUploading] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedDocToReject, setSelectedDocToReject] = useState<number | null>(null);
  const [rejectMotif, setRejectMotif] = useState('');

  // Relevé de compte
  const [releveEleveId, setReleveEleveId] = useState('');
  const [releveContratId, setReleveContratId] = useState('');

  useEffect(() => {
    loadData();
  }, [showArchived]);

  const loadData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const [statsData, elevesData, moniteursData, formateursData, secretairesData, vehiculesData, paiementsData, depensesData, permisData, contratsData] =
        await Promise.all([
          statsService.getDashboardStats(),
          eleveService.getAll(),
          employeService.getMoniteurs(showArchived ? false : true),
          employeService.getFormateurs(showArchived ? false : true),
          employeService.getSecretaires(showArchived ? false : true),
          vehiculeService.getAll(),
          paiementService.getAll(),
          depenseService.getAll(),
          permisService.getAll(),
          contratService.getAll(),
        ]);
      setStats(statsData);
      setEleves(elevesData.content);
      setMoniteurs(moniteursData.content);
      setFormateurs(formateursData.content);
      setSecretaires(secretairesData.content);
      setVehicules(vehiculesData);
      setPaiements(paiementsData);
      setDepenses(depensesData);
      setPermisList(permisData);
      setContrats(contratsData);
    } catch (error) {
      console.error('Erreur chargement données:', error);
    } finally {
      if (!silent) setLoading(false);
    }
  };



  // === Inscription ===
  const handleInscription = async (e: React.FormEvent) => {
    e.preventDefault(); 
    
    if (inscForm.cin && (inscForm.cin.length !== 8 || !/^\d{8}$/.test(inscForm.cin))) {
      toast.error('Le CIN doit comporter exactement 8 chiffres.');
      return;
    }
    if (inscForm.telephone && (inscForm.telephone.length !== 8 || !/^\d{8}$/.test(inscForm.telephone))) {
      toast.error('Le numéro de téléphone doit comporter exactement 8 chiffres.');
      return;
    }
    if (inscForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inscForm.email)) {
      toast.error('L\'adresse email est invalide.');
      return;
    }

    // Age Validation
    const selectedPermis = permisList.find(p => p.id === Number(inscForm.permisId));
    if (inscForm.dateNaissance && selectedPermis) {
      const birthDate = new Date(inscForm.dateNaissance);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      if (selectedPermis.ageMinimum && age < selectedPermis.ageMinimum) {
        toast.error(`L'élève n'a pas l'âge légal requis (${selectedPermis.ageMinimum} ans minimum) pour le permis ${selectedPermis.libelle}.`);
        return;
      }
    }

    const isPermisLourd = selectedPermis && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedPermis.code.toUpperCase());

    setInscLoading(true);
    try {
      await inscriptionService.inscrire({
        prenom: inscForm.prenom, nom: inscForm.nom, cin: inscForm.cin,
        telephone: inscForm.telephone, email: inscForm.email,
        dateNaissance: inscForm.dateNaissance || undefined,
        adresse: inscForm.adresse,
        login: inscForm.login, motDePasse: inscForm.motDePasse,
        moniteurId: Number(inscForm.moniteurId),
        formateurCodeId: inscForm.formateurCodeId ? Number(inscForm.formateurCodeId) : undefined,
        permisId: Number(inscForm.permisId),
        tarifSeanceConduite: inscForm.tarifConduite ? Number(inscForm.tarifConduite) : undefined,
        tarifSeanceCode: inscForm.tarifCode ? Number(inscForm.tarifCode) : undefined,
        avance: inscForm.avance ? Number(inscForm.avance) : undefined,
        dateObtentionPermisB: isPermisLourd && inscForm.dateObtentionPermisB ? inscForm.dateObtentionPermisB : undefined,
        numeroPermisB: isPermisLourd && inscForm.numeroPermisB ? inscForm.numeroPermisB : undefined,
      });
      setInscForm({ prenom: '', nom: '', cin: '', telephone: '', email: '', dateNaissance: '', adresse: '', login: '', motDePasse: '', moniteurId: '', formateurCodeId: '', permisId: '', tarifConduite: '50', tarifCode: '30', avance: '', dateObtentionPermisB: '', numeroPermisB: '' });
      toast.success('Candidat inscrit avec succès !'); loadData();
      setActiveTab('liste-eleves');
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de l\'inscription'); } finally { setInscLoading(false); }
  };

  // === Edit Eleve (Matching Secretary) ===
  const openEditEleve = (el: EleveDTO) => {
    setSelectedEleve(el);
    setEditEleveForm({
      prenom: el.prenom, nom: el.nom, cin: el.cin,
      telephone: el.telephone || '', email: el.email || '',
      dateNaissance: el.dateNaissance ? el.dateNaissance.split('T')[0] : '',
      adresse: el.adresse || ''
    });
    setShowEditEleve(true);
  };

  const handleUpdateEleve = async (e: React.FormEvent) => {
    e.preventDefault(); if (!selectedEleve) return;
    
    if (editEleveForm.cin && (editEleveForm.cin.length !== 8 || !/^\d{8}$/.test(editEleveForm.cin))) {
      toast.error('Le CIN doit comporter exactement 8 chiffres.');
      return;
    }
    if (editEleveForm.telephone && (editEleveForm.telephone.length !== 8 || !/^\d{8}$/.test(editEleveForm.telephone))) {
      toast.error('Le numéro de téléphone doit comporter exactement 8 chiffres.');
      return;
    }
    if (editEleveForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEleveForm.email)) {
      toast.error('L\'adresse email est invalide.');
      return;
    }

    setEleveLoading(true);
    try {
      await eleveService.update(selectedEleve.id, editEleveForm);
      setShowEditEleve(false); toast.success('Élève modifié avec succès !'); loadData();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de la modification'); }
    finally { setEleveLoading(false); }
  };

  const handleArchiveEleveAction = (el: EleveDTO) => {
    setSelectedEleve(el);
    setShowArchiveEleve(true);
  };

  // === Contracts (Matching Secretary) ===
  const handleCreateContrat = async (e: React.FormEvent) => {
    e.preventDefault(); 

    const eleve = eleves.find(el => String(el.id) === String(contratForm.eleveId));
    const selectedPermis = permisList.find(p => String(p.id) === String(contratForm.permisId));

    if (eleve && eleve.dateNaissance && selectedPermis) {
      const birthDate = new Date(eleve.dateNaissance);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      if (selectedPermis.ageMinimum && age < selectedPermis.ageMinimum) {
        toast.error(`L'élève n'a pas l'âge légal requis (${selectedPermis.ageMinimum} ans minimum) pour le permis ${selectedPermis.libelle}.`);
        return;
      }
    }

    const isPermisLourd = selectedPermis && selectedPermis.code && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedPermis.code.toUpperCase());

    setContratLoading(true);
    try {
      await contratService.create({
        eleveId: Number(contratForm.eleveId), moniteurId: Number(contratForm.moniteurId),
        formateurCodeId: contratForm.formateurCodeId ? Number(contratForm.formateurCodeId) : undefined,
        permisId: Number(contratForm.permisId),
        tarifSeanceConduite: Number(contratForm.tarifConduite), tarifSeanceCode: Number(contratForm.tarifCode),
        dateObtentionPermisB: isPermisLourd && contratForm.dateObtentionPermisB ? contratForm.dateObtentionPermisB : undefined,
        numeroPermisB: isPermisLourd && contratForm.numeroPermisB ? contratForm.numeroPermisB : undefined,
      });
      setShowAddContrat(false);
      setContratForm({ eleveId: '', moniteurId: '', formateurCodeId: '', permisId: '', tarifConduite: '50', tarifCode: '30', dateObtentionPermisB: '', numeroPermisB: '' });
      toast.success('Contrat créé avec succès !'); loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la création du contrat');
    } finally { setContratLoading(false); }
  };

  const openEditContrat = (c: ContratDTO) => {
    setEditingContrat(c);
    setEditContratForm({
      moniteurId: c.moniteurId?.toString() || '',
      formateurCodeId: c.formateurCodeId?.toString() || '',
      permisId: c.permisId?.toString() || '',
      tarifConduite: c.tarifSeanceConduite.toString(),
      tarifCode: c.tarifSeanceCode.toString()
    });
    setShowEditContrat(true);
  };

  const handleUpdateContrat = async (e: React.FormEvent) => {
    e.preventDefault(); if (!editingContrat) return;
    setContratLoading(true);
    try {
      await contratService.update(editingContrat.id, {
        eleveId: editingContrat.eleveId,
        moniteurId: Number(editContratForm.moniteurId),
        formateurCodeId: editContratForm.formateurCodeId ? Number(editContratForm.formateurCodeId) : undefined,
        permisId: Number(editContratForm.permisId),
        tarifSeanceConduite: Number(editContratForm.tarifConduite), tarifSeanceCode: Number(editContratForm.tarifCode),
      });
      setShowEditContrat(false); toast.success('Contrat modifié !'); loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la mise à jour du contrat');
    } finally { setContratLoading(false); }
  };

  const handleTerminateContrat = async (id: number) => {
    if (!confirm('Terminer ce contrat ? Cette action est irréversible.')) return;
    try { await contratService.terminate(id); toast.success('Contrat terminé'); loadData(); }
    catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const handleReactivateEleve = async (id: number) => {
    if (!confirm('Voulez-vous vraiment réactiver cet élève ?')) return;
    try {
      await eleveService.reactiver(id);
      toast.success('Élève réactivé avec succès !');
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la réactivation');
    }
  };

  const fetchDocuments = async (eleveId: number) => {
    try {
      const docs = await documentService.getByEleve(eleveId);
      setEleveDocuments(docs);
    } catch (e) {
      toast.error("Erreur lors du chargement des documents");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0];
    if (!file || !selectedEleveIdForDocs) {
      if (!selectedEleveIdForDocs) toast.error("Veuillez sélectionner un élève d'abord");
      return;
    }

    setDocUploading(true);
    try {
      await documentService.upload(Number(selectedEleveIdForDocs), file, type);
      toast.success(`${type} téléchargé avec succès`);
      fetchDocuments(Number(selectedEleveIdForDocs));
    } catch (e) {
      toast.error("Erreur lors de l'envoi du document");
    } finally {
      setDocUploading(false);
      e.target.value = ''; // Reset input
    }
  };

  const handleDeleteDocument = async (id: number) => {
    if (confirm("Voulez-vous supprimer ce document ?")) {
      try {
        await documentService.delete(id);
        toast.success("Document supprimé");
        fetchDocuments(Number(selectedEleveIdForDocs));
      } catch (e) {
        toast.error("Erreur lors de la suppression");
      }
    }
  };

  const handleDownload = async (id: number, filename: string) => {
    try {
      await documentService.download(id, filename);
    } catch (e) {
      toast.error("Erreur lors du téléchargement");
    }
  };

  const handleViewDoc = async (id: number) => {
    try {
      await documentService.view(id);
    } catch (e) {
      toast.error("Erreur lors de la visualisation");
    }
  };

  const handleValiderDoc = async (id: number) => {
    try {
      await documentService.valider(id);
      toast.success("Document validé");
      fetchDocuments(Number(selectedEleveIdForDocs));
    } catch (e) {
      toast.error("Erreur lors de la validation");
    }
  };

  const handleRefuserDoc = async () => {
    if (!selectedDocToReject || !rejectMotif) return;
    try {
      await documentService.refuser(selectedDocToReject, rejectMotif);
      toast.success("Document refusé");
      setShowRejectModal(false);
      setRejectMotif('');
      fetchDocuments(Number(selectedEleveIdForDocs));
    } catch (e) {
      toast.error("Erreur lors du refus");
    }
  };

  const inp = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all duration-300 outline-none text-gray-700 placeholder-gray-400 shadow-sm";

  const handleReactivate = async (id: number, role: string) => {
    if (confirm('Voulez-vous vraiment réactiver cet employé ?')) {
      try {
        await employeService.reactivate(id, role);
        toast.success('Employé réactivé !');
        loadData();
      } catch (error) {
        toast.error('Erreur lors de la réactivation');
      }
    }
  };

  const handleDeleteDepense = async (id: number) => {
    if (confirm('Voulez-vous vraiment supprimer cette dépense ?')) {
      try {
        await depenseService.delete(id);
        toast.success('Dépense supprimée !');
        loadData(true);
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const statusColor = (statut: string) => {
    switch (statut) {
      case 'EN_FORMATION': return 'bg-green-100 text-green-700';
      case 'CODE_REUSSI': return 'bg-blue-100 text-blue-700';
      case 'PERMIS_OBTENU': return 'bg-purple-100 text-purple-700';
      case 'ARCHIVE': return 'bg-gray-100 text-gray-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  const vehiculeStatusColor = (statut: string) => {
    switch (statut) {
      case 'DISPONIBLE': return 'bg-green-100 text-green-700';
      case 'HORS_SERVICE': return 'bg-red-100 text-red-700';
      case 'EN_UTILISATION': return 'bg-blue-100 text-blue-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  const encaissements = paiements.filter(p => p.statut !== 'REMBOURSE');
  const totalRevenu = encaissements.reduce((sum, p) => sum + p.montant, 0);
  const totalDepense = depenses.reduce((sum, d) => sum + d.montant, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header title="Tableau de Bord Admin" role="Administrateur" />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement des données...</p>
          </div>
        </div>
      </div>
    );
  }

  const tabs: MobileTab[] = [
    { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
    { id: 'planning', label: 'Planning', icon: Calendar },
    { id: 'employes', label: 'Employés', icon: UserCheck },
    { id: 'vehicules', label: 'Véhicules', icon: Car },
    { id: 'finances', label: 'Finances', icon: DollarSign },
    { id: 'inscriptions', label: 'Candidats', icon: UserPlus },
    { id: 'liste-eleves', label: 'Élèves', icon: Users },
    { id: 'contrats', label: 'Contrats', icon: FileText },
    { id: 'releve-compte', label: 'Relevé', icon: FileStack },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="print:hidden">
        <Header 
          title="Tableau de Bord Admin" 
          userName="Admin" 
          role="Administrateur" 
          tabs={tabs}
          activeTab={activeTab}
          onTabSelect={(id) => setActiveTab(id as TabType)}
        />
      </div>

      {/* Navigation par onglets Desktop */}
      <div className="bg-white border-b print:hidden hidden md:block">
        <div className="container mx-auto px-6">
          <div className="flex gap-1">
            {/* Navigation par onglets */}
            {tabs.slice(0, 2).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition ${activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}

            {/* Menu Candidats avec Hover Dropdown */}
            <div
              className="relative group"
              onMouseEnter={() => setShowCandidatsDropdown(true)}
              onMouseLeave={() => setShowCandidatsDropdown(false)}
            >
              <button
                className={`flex items-center gap-2 px-6 py-4 font-medium transition ${['inscriptions', 'liste-eleves', 'contrats'].includes(activeTab)
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                <Users className="w-5 h-5" />
                Candidats
              </button>

              <div className={`absolute left-0 w-56 bg-white shadow-xl rounded-b-xl border border-gray-100 z-50 transition-all duration-200 ${showCandidatsDropdown ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'
                }`}>
                <button
                  onClick={() => { setActiveTab('inscriptions'); setShowCandidatsDropdown(false); }}
                  className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
                >
                  Inscriptions
                </button>
                <button
                  onClick={() => { setActiveTab('liste-eleves'); setShowCandidatsDropdown(false); }}
                  className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
                >
                  Liste des Élèves
                </button>
                <button
                  onClick={() => { setActiveTab('contrats'); setShowCandidatsDropdown(false); }}
                  className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
                >
                  Contrats
                </button>
                <button
                  onClick={() => { setActiveTab('releve-compte'); setShowCandidatsDropdown(false); }}
                  className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
                >
                  Relevé Élève
                </button>
              </div>
            </div>

            {tabs.slice(2, 5).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition ${activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}


          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">


        {/* Dashboard */}
        {activeTab === 'dashboard' && stats && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Statistiques Générales</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                title="Élèves Actifs"
                value={stats.elevesActifs}
                icon={Users}
                color="bg-blue-600"
              />
              <StatCard
                title="Revenus Totaux"
                value={`${totalRevenu.toLocaleString()} TND`}
                icon={DollarSign}
                color="bg-green-600"
              />
              <StatCard
                title="Séances Conduite"
                value={stats.totalSeancesConduite}
                icon={Clock}
                color="bg-purple-600"
              />
              <StatCard
                title="Taux de Réussite"
                value={`${stats.tauxReussite}%`}
                icon={CheckCircle}
                color="bg-purple-600"
              />
              <StatCard
                title="Profit Net"
                value={`${(totalRevenu - totalDepense).toLocaleString()} TND`}
                icon={TrendingUp}
                color="bg-green-600"
              />
            </div>

            {/* Graphiques et informations supplémentaires */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Activité Récente</h3>
                <div className="space-y-3">
                  {eleves.slice(0, 5).map((eleve) => (
                    <div key={eleve.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
                          {eleve.prenom.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {eleve.prenom} {eleve.nom}
                          </p>
                          <p className="text-xs text-gray-600">Inscrit le {eleve.dateInscription}</p>
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor(eleve.statut)}`}
                      >
                        {eleve.statut}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">État des Véhicules</h3>
                <div className="space-y-3">
                  {vehicules.map((vehicule) => (
                    <div key={vehicule.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Car className="w-8 h-8 text-gray-600" />
                        <div>
                          <p className="font-medium text-gray-900">
                            {vehicule.marque} {vehicule.modele}
                          </p>
                          <p className="text-xs text-gray-600">{vehicule.immatriculation}</p>
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${vehiculeStatusColor(vehicule.statut)}`}
                      >
                        {vehicule.statut}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Planning */}
        {activeTab === 'planning' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Planning Général — Toutes les séances</h2>
            <div className="hidden md:block">
              <WeeklySchedule viewMode="stories" title="Planning Global" />
            </div>
            <div className="md:hidden">
              <MobileWeeklySchedule title="Planning Global" />
            </div>
          </div>
        )}
        {/* Inscriptions (Matching Secretary) */}
        {activeTab === 'inscriptions' && (
          <div className="max-w-6xl mx-auto animate-fadeIn">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-blue-100 rounded-2xl text-blue-600">
                <UserCheckIcon className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-gray-900">Nouvelle Inscription</h2>
                <p className="text-gray-500">Enregistrez un nouveau candidat dans le système</p>
              </div>
            </div>

            <form onSubmit={handleInscription} className="space-y-6">
              {/* Section 1: État Civil */}
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md">
                <div className="px-8 py-4 bg-gray-50/50 border-b border-gray-100 flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Informations Personnelles</h3>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Prénom *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <User className="w-4 h-4" />
                      </div>
                      <input type="text" required value={inscForm.prenom} onChange={e => setInscForm(p => ({ ...p, prenom: e.target.value }))} className={`${inp} pl-11`} placeholder="Prénom" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Nom *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <User className="w-4 h-4" />
                      </div>
                      <input type="text" required value={inscForm.nom} onChange={e => setInscForm(p => ({ ...p, nom: e.target.value }))} className={`${inp} pl-11`} placeholder="Nom" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">CIN *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <input type="text" required value={inscForm.cin} onChange={e => setInscForm(p => ({ ...p, cin: e.target.value }))} className={`${inp} pl-11`} placeholder="8 chiffres" maxLength={8} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Téléphone</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <Phone className="w-4 h-4" />
                      </div>
                      <input type="tel" value={inscForm.telephone} onChange={e => setInscForm(p => ({ ...p, telephone: e.target.value }))} className={`${inp} pl-11`} placeholder="8 chiffres" maxLength={8} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Email</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input type="email" value={inscForm.email} onChange={e => setInscForm(p => ({ ...p, email: e.target.value }))} className={`${inp} pl-11`} placeholder="exemple@mail.com" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Date de Naissance</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <input type="date" value={inscForm.dateNaissance} onChange={e => setInscForm(p => ({ ...p, dateNaissance: e.target.value }))} className={`${inp} pl-11`} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Adresse</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <input type="text" value={inscForm.adresse} onChange={e => setInscForm(p => ({ ...p, adresse: e.target.value }))} className={`${inp} pl-11`} placeholder="Adresse" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Formation */}
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md">
                <div className="px-8 py-4 bg-gray-50/50 border-b border-gray-100 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Paramètres de Formation</h3>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Identifiant (Login) *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <User className="w-4 h-4" />
                      </div>
                      <input type="text" required value={inscForm.login} onChange={e => setInscForm(p => ({ ...p, login: e.target.value }))} className={`${inp} pl-11`} placeholder="amira.benali" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Mot de passe *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input type="password" required value={inscForm.motDePasse} onChange={e => setInscForm(p => ({ ...p, motDePasse: e.target.value }))} className={`${inp} pl-11`} placeholder="••••••••" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Type de Permis *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <Award className="w-4 h-4" />
                      </div>
                      <select required value={inscForm.permisId} onChange={e => setInscForm(p => ({ ...p, permisId: e.target.value, moniteurId: '' }))} className={`${inp} pl-11 appearance-none`}>
                        <option value="">Choisir...</option>
                        {permisList.map(p => <option key={p.id} value={p.id}>{p.libelle}</option>)}
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Moniteur Conduite *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <Users className="w-4 h-4" />
                      </div>
                      <select required value={inscForm.moniteurId} onChange={e => setInscForm(p => ({ ...p, moniteurId: e.target.value }))} className={`${inp} pl-11 appearance-none`} disabled={!inscForm.permisId}>
                        <option value="">{!inscForm.permisId ? "Sélectionnez un permis" : "Choisir..."}</option>
                        {(() => {
                          const selectedP = permisList.find(p => String(p.id) === String(inscForm.permisId));
                          if (!selectedP) return [];
                          return moniteurs.filter(m => m.actif !== false && m.specialites?.includes(selectedP.libelle));
                        })().map(m => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>

                {(() => {
                  const selectedP = permisList.find(p => String(p.id) === String(inscForm.permisId));
                  const isHeavy = selectedP && selectedP.code && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedP.code.toUpperCase());
                  if (!isHeavy) return null;
                  return (
                    <div className="mx-8 mb-8 p-6 bg-blue-50 rounded-2xl border border-blue-100 animate-in slide-in-from-top-2 duration-300">
                      <h4 className="text-sm font-bold text-blue-800 mb-4 flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        Vérification Préalable (Permis B)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-blue-800 uppercase ml-1">Date d'obtention *</label>
                          <input type="date" value={inscForm.dateObtentionPermisB} onChange={e => setInscForm(p => ({ ...p, dateObtentionPermisB: e.target.value }))} required
                            className="w-full px-4 py-2 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-blue-800 uppercase ml-1">Numéro du Permis B</label>
                          <input type="text" value={inscForm.numeroPermisB} onChange={e => setInscForm(p => ({ ...p, numeroPermisB: e.target.value }))}
                            className="w-full px-4 py-2 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="N° Permis" />
                        </div>
                      </div>
                      <p className="text-xs text-blue-600 mt-4 font-medium italic">Le candidat doit obligatoirement détenir le permis B depuis au moins 2 ans.</p>
                    </div>
                  );
                })()}

                <div className="px-8 pb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Formateur Code</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <Users className="w-4 h-4" />
                      </div>
                      <select value={inscForm.formateurCodeId} onChange={e => setInscForm(p => ({ ...p, formateurCodeId: e.target.value }))} className={`${inp} pl-11 appearance-none`}>
                        <option value="">(Optionnel)</option>
                        {formateurs.filter(f => f.actif !== false).map(f => <option key={f.id} value={f.id}>{f.prenom} {f.nom}</option>)}
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Finance */}
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md">
                <div className="px-8 py-4 bg-gray-50/50 border-b border-gray-100 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Conditions Financières</h3>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Tarif Conduite (TND)</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <input type="number" step="0.001" value={inscForm.tarifConduite} onChange={e => setInscForm(p => ({ ...p, tarifConduite: e.target.value }))} className={`${inp} pl-11`} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Tarif Code (TND)</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <input type="number" step="0.001" value={inscForm.tarifCode} onChange={e => setInscForm(p => ({ ...p, tarifCode: e.target.value }))} className={`${inp} pl-11`} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Montant Avancé (TND)</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-600 transition-colors">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <input type="number" value={inscForm.avance} onChange={e => setInscForm(p => ({ ...p, avance: e.target.value }))} className={`${inp} pl-11`} placeholder="0" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button type="submit" disabled={inscLoading} className="group relative flex items-center gap-3 bg-blue-600 text-white px-10 py-4 rounded-2xl hover:bg-blue-700 transition-all duration-300 font-bold shadow-lg shadow-blue-200 disabled:opacity-50">
                  {inscLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <UserPlus className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  )}
                  {inscLoading ? 'Inscription en cours...' : 'Inscrire le Candidat'}
                </button>
              </div>
            </form>

            {/* ===== GESTION DES DOCUMENTS (Matching Secretary) ===== */}
            <div className="mt-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Gestion des Documents</h2>
              <div className="bg-white rounded-xl shadow-lg p-8">
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sélectionner Élève</label>
                  <select 
                    className={inp} 
                    value={selectedEleveIdForDocs} 
                    onChange={(e) => {
                      setSelectedEleveIdForDocs(e.target.value);
                      if (e.target.value) fetchDocuments(Number(e.target.value));
                      else setEleveDocuments([]);
                    }}
                  >
                    <option value="">Choisir un élève...</option>
                    {eleves.map(el => <option key={el.id} value={el.id}>{el.prenom} {el.nom}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { id: 'CIN', label: 'CIN' },
                    { id: 'PHOTO', label: 'Photo d\'identité' },
                    { id: 'CERTIFICAT_MEDICAL', label: 'Certificat Médical' },
                    { id: 'PERMIS_B', label: 'Permis B' }
                  ].map(docType => {
                    const existingDoc = eleveDocuments.find(d => d.type === docType.id);
                    
                    return (
                      <div key={docType.id} className={`relative border-2 border-dashed rounded-2xl p-6 transition-all duration-300 text-center ${existingDoc ? 'border-green-200 bg-green-50/30' : 'border-gray-200 hover:border-blue-400 bg-white'}`}>
                        {docUploading ? (
                          <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] flex items-center justify-center z-10 rounded-2xl">
                            <RefreshCw className="w-6 h-6 text-blue-600 animate-spin" />
                          </div>
                        ) : null}

                        {existingDoc ? (
                          <div className="space-y-3">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                              <CheckCircle className="w-6 h-6" />
                            </div>
                            <p className="font-bold text-gray-900">{docType.label}</p>
                            <p className="text-xs text-gray-500 truncate px-2" title={existingDoc.nomDoc}>{existingDoc.nomDoc}</p>
                             
                             {existingDoc.statut === 'REJECTED' && (
                               <p className="text-[10px] text-red-500 font-bold bg-red-50 px-2 py-1 rounded mt-1">
                                 Refusé : {existingDoc.commentaireRefus}
                               </p>
                             )}

                             <div className="flex items-center justify-center gap-1 pt-2">
                               <button 
                                 onClick={() => handleViewDoc(existingDoc.id)}
                                 className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                 title="Voir le document"
                               >
                                 <Eye className="w-4 h-4" />
                               </button>

                               <button 
                                 onClick={() => handleDownload(existingDoc.id, existingDoc.nomDoc)}
                                 className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                 title="Télécharger"
                               >
                                 <Download className="w-4 h-4" />
                               </button>
                               
                               {existingDoc.statut !== 'VALIDATED' && (
                                 <button 
                                   onClick={() => handleValiderDoc(existingDoc.id)}
                                   className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                   title="Valider"
                                 >
                                   <CheckCircle className="w-4 h-4" />
                                 </button>
                               )}

                               {existingDoc.statut !== 'REJECTED' && (
                                 <button 
                                   onClick={() => {
                                     setSelectedDocToReject(existingDoc.id);
                                     setShowRejectModal(true);
                                   }}
                                   className="p-1.5 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                                   title="Refuser"
                                 >
                                   <XCircle className="w-4 h-4" />
                                 </button>
                               )}

                               <button 
                                 onClick={() => handleDeleteDocument(existingDoc.id)}
                                 className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                 title="Supprimer"
                               >
                                 <Trash2 className="w-4 h-4" />
                               </button>
                             </div>
                          </div>
                        ) : (
                          <>
                            <Upload className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                            <p className="font-bold text-gray-900 mb-1">{docType.label}</p>
                            <p className="text-xs text-gray-500 mb-4">PDF, JPG, PNG (Max 5MB)</p>
                            <label className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${!selectedEleveIdForDocs ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-blue-100 text-blue-600 hover:bg-blue-200'}`}>
                              <span>Parcourir</span>
                              <input 
                                type="file" 
                                className="hidden" 
                                accept=".pdf,.jpg,.jpeg,.png" 
                                disabled={!selectedEleveIdForDocs || docUploading}
                                onChange={(e) => handleFileUpload(e, docType.id)}
                              />
                            </label>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Liste des élèves (Matching Secretary) */}
        {activeTab === 'liste-eleves' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Liste des Élèves Inscrits</h2>
              <div className="flex bg-gray-100 p-1 rounded-lg self-start sm:self-auto">
                <button
                  onClick={() => setShowArchivedEleves(false)}
                  className={`px-4 py-1 rounded-md text-sm font-medium transition ${!showArchivedEleves ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  Actifs
                </button>
                <button
                  onClick={() => setShowArchivedEleves(true)}
                  className={`px-4 py-1 rounded-md text-sm font-medium transition ${showArchivedEleves ? 'bg-white shadow text-red-600' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  Archivés
                </button>
              </div>
            </div>
            
            {/* Filtres de recherche */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher par nom ou prénom..."
                  value={filterName}
                  onChange={(e) => setFilterName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
                <Users className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
              </div>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher par CIN..."
                  value={filterCin}
                  onChange={(e) => setFilterCin(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
                <FileText className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
              </div>
            </div>

            <div className="hidden md:block bg-white rounded-xl shadow-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Élève</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">CIN</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Contact</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Inscription</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Statut</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {eleves
                    .filter(el => {
                      if (showArchivedEleves) return !el.actif;
                      return el.actif;
                    })
                    .filter(el => {
                      const fullName = `${el.prenom} ${el.nom}`.toLowerCase();
                      const searchName = filterName.toLowerCase();
                      const searchCin = filterCin.toLowerCase();
                      return fullName.includes(searchName) && el.cin.toLowerCase().includes(searchCin);
                    })
                    .map(el => (
                    <tr key={el.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{el.prenom} {el.nom}</div>
                        <div className="text-xs text-gray-500">{el.email}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{el.cin}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{el.telephone}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {el.dateInscription}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${el.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                          {el.actif ? 'Actif' : 'Archivé'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
                          <button onClick={() => openEditEleve(el)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Modifier">
                            <Edit className="w-5 h-5" />
                          </button>
                          {el.actif ? (
                            <button onClick={() => handleArchiveEleveAction(el)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Archiver">
                              <Trash2 className="w-5 h-5" />
                            </button>
                          ) : (
                            <button onClick={() => handleReactivateEleve(el.id)} className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition" title="Réactiver">
                              <RefreshCw className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {eleves.length === 0 && (
                    <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500 italic">Aucun élève trouvé</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="md:hidden grid grid-cols-1 gap-4">
              {eleves
                .filter(el => {
                  if (showArchivedEleves) return !el.actif;
                  return el.actif;
                })
                .filter(el => {
                  const fullName = `${el.prenom} ${el.nom}`.toLowerCase();
                  const searchName = filterName.toLowerCase();
                  const searchCin = filterCin.toLowerCase();
                  return fullName.includes(searchName) && el.cin.toLowerCase().includes(searchCin);
                })
                .map(el => (
                  <MobileEleveCard 
                    key={el.id}
                    eleve={el}
                    showArchived={showArchivedEleves}
                    statusColor={statusColor}
                    onView={(e) => { setSelectedEleve(e); setShowViewEleve(true); }}
                    onEdit={openEditEleve}
                    onArchive={handleArchiveEleveAction}
                    onReactivate={handleReactivateEleve}
                  />
                ))}
            </div>
          </div>
        )}

        {/* Gestion des Contrats (Matching Secretary) */}
        {activeTab === 'contrats' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Gestion des Contrats</h2>
              <button onClick={() => setShowAddContrat(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                <Plus className="w-5 h-5" />Nouveau Contrat
              </button>
            </div>

            <div className="hidden md:block bg-white rounded-xl shadow-lg overflow-hidden">
              <table className="w-full"><thead className="bg-gray-50"><tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">N° Contrat</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Élève</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Formateurs</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Permis</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tarifs</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Séances</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Total</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Statut</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
              </tr></thead><tbody className="divide-y divide-gray-200">
                  {contrats.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">{c.numeroContrat}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{c.eleveNom}</td>
                      <td className="px-6 py-4 text-xs text-gray-900">
                        <p><span className="font-semibold">Conduite:</span> {c.moniteurNom || '-'}</p>
                        <p><span className="font-semibold">Code:</span> {c.formateurCodeNom || '-'}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{c.permisLibelle}</td>
                      <td className="px-6 py-4 text-xs text-gray-600">
                        <p>Conduite: {c.tarifSeanceConduite} TND</p>
                        <p>Code: {c.tarifSeanceCode} TND</p>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-600">
                        <p>{c.nbSeancesConduite} conduite</p>
                        <p>{c.nbSeancesCode} code</p>
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-900">{c.montantTotal} TND</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.termine ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                          }`}>
                          {c.termine ? 'Terminé' : 'En cours'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-1">
                          <button onClick={() => openEditContrat(c)} className="p-1 text-blue-600 hover:bg-blue-50 rounded" title="Modifier">
                            <Edit className="w-4 h-4" />
                          </button>
                          {!c.termine && (
                            <button onClick={() => handleTerminateContrat(c.id)} className="p-1 text-red-600 hover:bg-red-50 rounded" title="Terminer">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden grid grid-cols-1 gap-4">
              {contrats.map(c => (
                <MobileContratCard 
                  key={c.id}
                  contrat={c}
                  onView={() => {}} // Could add view modal if needed
                  onEdit={openEditContrat}
                  onTerminate={handleTerminateContrat}
                />
              ))}
            </div>
          </div>
        )}

        {/* Gestion Employés */}
        {activeTab === 'employes' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <h2 className="text-2xl font-bold text-gray-900">Gestion des Employés</h2>
                <div className="flex bg-gray-100 p-1 rounded-lg self-start sm:self-auto">
                  <button
                    onClick={() => setShowArchived(false)}
                    className={`px-4 py-1 rounded-md text-sm font-medium transition ${!showArchived ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
                  >
                    Actifs
                  </button>
                  <button
                    onClick={() => setShowArchived(true)}
                    className={`px-4 py-1 rounded-md text-sm font-medium transition ${showArchived ? 'bg-white shadow text-red-600' : 'text-gray-600 hover:text-gray-900'}`}
                  >
                    Archivés
                  </button>
                </div>
              </div>
              {!showArchived && (
                <button onClick={() => setShowAddEmploye(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                  <Plus className="w-5 h-5" />
                  Ajouter Employé
                </button>
              )}
            </div>

            <div className="space-y-6">
              {/* Moniteurs */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Moniteurs de Conduite</h3>
                <div className="hidden md:block space-y-3">
                  {moniteurs.map((moniteur) => (
                    <div key={moniteur.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-semibold text-lg">
                          {moniteur.prenom.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {moniteur.prenom} {moniteur.nom}
                          </p>
                          <p className="text-sm text-gray-600">{moniteur.email}</p>
                          <p className="text-sm text-gray-600">{moniteur.telephone}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">{moniteur.specialites?.join(', ') || '-'}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => { setSelectedEmploye(moniteur); setShowViewEmploye(true); }}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition" title="Voir fiche">
                          <Eye className="w-4 h-4" />
                        </button>
                        {!showArchived ? (
                          <>
                            <button onClick={() => { setSelectedEmploye(moniteur); setShowEditEmploye(true); }}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Modifier">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => { setSelectedEmploye(moniteur); setShowDeactivateEmploye(true); }}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Désactiver">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <button onClick={() => handleReactivate(moniteur.id, 'MONITEUR')}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Réactiver">
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="md:hidden grid grid-cols-1 gap-4">
                  {moniteurs.map((moniteur) => (
                    <MobileEmployeCard 
                      key={moniteur.id}
                      employe={moniteur}
                      roleType="MONITEUR"
                      showArchived={showArchived}
                      onView={(e) => { setSelectedEmploye(e); setShowViewEmploye(true); }}
                      onEdit={(e) => { setSelectedEmploye(e); setShowEditEmploye(true); }}
                      onDeactivate={(e) => { setSelectedEmploye(e); setShowDeactivateEmploye(true); }}
                      onReactivate={handleReactivate}
                    />
                  ))}
                </div>
              </div>

              {/* Formateurs Code */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Formateurs Code</h3>
                <div className="hidden md:block space-y-3">
                  {formateurs.map((formateur) => (
                    <div key={formateur.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-semibold text-lg">
                          {formateur.prenom.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {formateur.prenom} {formateur.nom}
                          </p>
                          <p className="text-sm text-gray-600">{formateur.email}</p>
                          <p className="text-sm text-gray-600">{formateur.telephone}</p>
                        </div>
                      </div>
                      <div className="text-right">
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => { setSelectedEmploye(formateur); setShowViewEmploye(true); }}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition" title="Voir fiche">
                          <Eye className="w-4 h-4" />
                        </button>
                        {!showArchived ? (
                          <>
                            <button onClick={() => { setSelectedEmploye(formateur); setShowEditEmploye(true); }}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Modifier">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => { setSelectedEmploye(formateur); setShowDeactivateEmploye(true); }}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Désactiver">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <button onClick={() => handleReactivate(formateur.id, 'FORMATEUR_CODE')}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Réactiver">
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="md:hidden grid grid-cols-1 gap-4">
                  {formateurs.map((formateur) => (
                    <MobileEmployeCard 
                      key={formateur.id}
                      employe={formateur}
                      roleType="FORMATEUR"
                      showArchived={showArchived}
                      onView={(e) => { setSelectedEmploye(e); setShowViewEmploye(true); }}
                      onEdit={(e) => { setSelectedEmploye(e); setShowEditEmploye(true); }}
                      onDeactivate={(e) => { setSelectedEmploye(e); setShowDeactivateEmploye(true); }}
                      onReactivate={handleReactivate}
                    />
                  ))}
                </div>
              </div>

              {/* Secr��taires */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Secrétaires</h3>
                <div className="hidden md:block space-y-3">
                  {secretaires.map((sec) => (
                    <div key={sec.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold text-lg">
                          {sec.prenom.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{sec.prenom} {sec.nom}</p>
                          <p className="text-sm text-gray-600">{sec.email}</p>
                          <p className="text-sm text-gray-600">{sec.telephone}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => { setSelectedEmploye(sec); setShowViewEmploye(true); }}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition" title="Voir fiche">
                          <Eye className="w-4 h-4" />
                        </button>
                        {!showArchived ? (
                          <>
                            <button onClick={() => { setSelectedEmploye(sec); setShowEditEmploye(true); }}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Modifier">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => { setSelectedEmploye(sec); setShowDeactivateEmploye(true); }}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Désactiver">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <button onClick={() => handleReactivate(sec.id, 'SECRETAIRE')}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Réactiver">
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {secretaires.length === 0 && (
                    <p className="text-gray-500 text-center py-4">Aucune secrétaire</p>
                  )}
                </div>
                <div className="md:hidden grid grid-cols-1 gap-4">
                  {secretaires.map((sec) => (
                    <MobileEmployeCard 
                      key={sec.id}
                      employe={sec}
                      roleType="SECRETAIRE"
                      showArchived={showArchived}
                      onView={(e) => { setSelectedEmploye(e); setShowViewEmploye(true); }}
                      onEdit={(e) => { setSelectedEmploye(e); setShowEditEmploye(true); }}
                      onDeactivate={(e) => { setSelectedEmploye(e); setShowDeactivateEmploye(true); }}
                      onReactivate={handleReactivate}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Gestion Véhicules */}
        {activeTab === 'vehicules' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Gestion des Véhicules</h2>
              <button onClick={() => setShowAddVehicule(true)} className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto">
                <Plus className="w-5 h-5" />
                Ajouter Véhicule
              </button>
            </div>

            <div className="hidden md:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {vehicules.map((vehicule) => (
                <div key={vehicule.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Car className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">
                          {vehicule.marque} {vehicule.modele}
                        </p>
                        <p className="text-sm text-gray-600">{vehicule.immatriculation}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${vehiculeStatusColor(vehicule.statut)}`}>
                      {vehicule.statut}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Kilométrage:</span>
                      <span className="font-medium text-gray-900">{vehicule.kilometrage?.toLocaleString()} km</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Prochaine visite:</span>
                      <span className="font-medium text-gray-900">{vehicule.prochaineVisite || '-'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Prochaine vignette:</span>
                      <span className="font-medium text-gray-900">{vehicule.prochaineVignette || '-'}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button onClick={() => { setSelectedVehicule(vehicule); setShowEditVehicule(true); }}
                      className="flex-1 flex items-center justify-center gap-2 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 transition text-sm font-medium">
                      <Edit className="w-4 h-4" />
                      Modifier
                    </button>
                    <button onClick={() => { setSelectedVehicule(vehicule); setShowDeleteVehicule(true); }}
                      className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 transition text-sm font-medium">
                      <Trash2 className="w-4 h-4" />
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="md:hidden grid grid-cols-1 gap-4">
              {vehicules.map((vehicule) => (
                <MobileVehiculeCard 
                  key={vehicule.id}
                  vehicule={vehicule}
                  vehiculeStatusColor={vehiculeStatusColor}
                  onEdit={(v) => { setSelectedVehicule(v); setShowEditVehicule(true); }}
                  onDelete={(v) => { setSelectedVehicule(v); setShowDeleteVehicule(true); }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Gestion Finances */}
        {activeTab === 'finances' && (
          <div className="animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight">Gestion des Finances</h2>
                <div className="h-1.5 w-12 bg-blue-600 rounded-full mt-2"></div>
              </div>

              <div className="flex bg-white p-1.5 rounded-2xl border border-gray-100 shadow-sm">
                <button
                  onClick={() => setActiveFinanceTab('revenus')}
                  className={`px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${activeFinanceTab === 'revenus' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                  Revenus
                </button>
                <button
                  onClick={() => setActiveFinanceTab('depenses')}
                  className={`px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${activeFinanceTab === 'depenses' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                  Dépenses
                </button>
              </div>
            </div>

            {/* Statistiques Finances */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Revenus Totaux</p>
                <p className="text-3xl font-black text-green-600">+{totalRevenu.toLocaleString()} TND</p>
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Dépenses Totales</p>
                <p className="text-3xl font-black text-red-600">-{totalDepense.toLocaleString()} TND</p>
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Balance Nette</p>
                <p className={`text-3xl font-black ${totalRevenu - totalDepense >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                  {(totalRevenu - totalDepense).toLocaleString()} TND
                </p>
              </div>
            </div>

            {activeFinanceTab === 'revenus' && (
              <div className="animate-in slide-in-from-left duration-300">
                <div className="flex justify-end gap-3 mb-6">
                  <button onClick={() => setShowAddPaiement(true)} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition font-bold shadow-lg shadow-blue-100">
                    <Plus className="w-5 h-5" />
                    Nouveau Paiement
                  </button>
                </div>

                <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50/50 border-b border-gray-100">
                      <tr>
                        <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">N° Reçu</th>
                        <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Élève</th>
                        <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Date</th>
                        <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Montant</th>
                        <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Mode</th>
                        <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Statut</th>
                        <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {encaissements.map((paiement) => {
                        return (
                          <tr key={paiement.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-8 py-5 font-bold text-gray-900">{paiement.numeroRecu}</td>
                            <td className="px-8 py-5">
                              <p className="font-bold text-gray-900">{paiement.eleveNom || '-'}</p>
                              <p className="text-xs text-gray-500">{paiement.contratNumero || ''}</p>
                            </td>
                            <td className="px-8 py-5 text-sm text-gray-600">{paiement.datePaiement}</td>
                            <td className="px-8 py-5">
                              <p className="font-black text-green-600">
                                +{paiement.montant?.toLocaleString()} TND
                              </p>
                            </td>
                            <td className="px-8 py-5 text-sm text-gray-600 font-medium">{paiement.modePaiement}</td>
                            <td className="px-8 py-5">
                              <span className="px-4 py-1.5 rounded-full text-[11px] font-bold shadow-sm bg-green-100 text-green-700">
                                VALIDE
                              </span>
                            </td>
                            <td className="px-8 py-5">
                              <button className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition">
                                <Download className="w-5 h-5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="md:hidden grid grid-cols-1 gap-4">
                  {encaissements.map((paiement) => (
                    <MobilePaiementCard key={paiement.id} paiement={paiement} />
                  ))}
                </div>
              </div>
            )}

            {activeFinanceTab === 'depenses' && (
              <div className="animate-in slide-in-from-right duration-300">
                <div className="flex justify-end mb-6">
                  <button onClick={() => setShowAddDepense(true)} className="flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 transition font-bold shadow-lg shadow-red-100">
                    <Plus className="w-5 h-5" />
                    Enregistrer une Dépense
                  </button>
                </div>

                <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50/50 border-b border-gray-100">
                      <tr>
                        <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Date</th>
                        <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Type</th>
                        <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Description</th>
                        <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Montant</th>
                        <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Mode</th>
                        <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {depenses.map((depense) => (
                        <tr key={depense.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-8 py-5 text-sm font-bold text-gray-600">{depense.dateDepense}</td>
                          <td className="px-8 py-5">
                            <span className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest ${depense.type === 'VEHICULE' ? 'bg-orange-100 text-orange-700' :
                              depense.type === 'PERSONNEL' ? 'bg-blue-100 text-blue-700' :
                                depense.type === 'ECOLE' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                              }`}>
                              {depense.type}
                            </span>
                          </td>
                          <td className="px-8 py-5 font-medium text-gray-900">{depense.description}</td>
                          <td className="px-8 py-5 font-black text-red-600">
                            -{depense.montant?.toLocaleString()} TND
                          </td>
                          <td className="px-8 py-5 text-sm text-gray-600 font-medium">{depense.modePaiement}</td>
                          <td className="px-8 py-5">
                            <div className="flex justify-center">
                              <button onClick={() => handleDeleteDepense(depense.id)} className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition">
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {depenses.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-8 py-12 text-center text-gray-400 italic">Aucune dépense enregistrée</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="md:hidden grid grid-cols-1 gap-4">
                  {depenses.map((depense) => (
                    <MobileDepenseCard key={depense.id} depense={depense} onDelete={handleDeleteDepense} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Relevé de Compte Élève */}
        {activeTab === 'releve-compte' && (
          <div className="animate-in fade-in duration-500">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-2 print:hidden">Relevé de Compte Élève</h2>
            <div className="h-1.5 w-12 bg-blue-600 rounded-full mb-8 print:hidden"></div>

            {/* Filtres */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8 flex flex-col md:flex-row gap-6 print:hidden">
              <div className="flex-1">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Sélectionner un Élève</label>
                <div className="relative">
                  <Users className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                  <select
                    value={releveEleveId}
                    onChange={(e) => {
                      setReleveEleveId(e.target.value);
                      setReleveContratId('');
                    }}
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all font-medium"
                  >
                    <option value="">Choisir un élève...</option>
                    {eleves.map(el => (
                      <option key={el.id} value={el.id}>{el.prenom} {el.nom} ({el.cin})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex-1">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Sélectionner un Contrat</label>
                <div className="relative">
                  <FileStack className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                  <select
                    disabled={!releveEleveId}
                    value={releveContratId}
                    onChange={(e) => setReleveContratId(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all font-medium disabled:opacity-50"
                  >
                    <option value="">{!releveEleveId ? "Sélectionnez d'abord un élève" : "Choisir un contrat..."}</option>
                    {contrats
                      .filter(c => String(c.eleveId) === releveEleveId)
                      .map(c => (
                        <option key={c.id} value={c.id}>Contrat {c.numeroContrat} - {c.permisLibelle}</option>
                      ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Contenu du relevé */}
            {releveContratId && (() => {
              const selectedContrat = contrats.find(c => String(c.id) === releveContratId);
              if (!selectedContrat) return null;

              // Historique consolidé
              const historiquePaiements = paiements
                .filter(p => String(p.contratId) === releveContratId && p.statut === 'VALIDE')
                .map(p => ({
                  id: `p_${p.id}`,
                  date: p.datePaiement,
                  type: 'PAIEMENT',
                  montant: p.montant,
                  modePaiement: p.modePaiement,
                  description: `Paiement - Reçu N°${p.numeroRecu || '-'}`,
                  timestamp: new Date(p.datePaiement).getTime()
                }));

              const historiqueRemboursements = depenses
                .filter(d => d.type === 'REMBOURSEMENT' && String(d.contratId) === releveContratId)
                .map(d => ({
                  id: `d_${d.id}`,
                  date: d.dateDepense,
                  type: 'REMBOURSEMENT',
                  montant: d.montant,
                  modePaiement: d.modePaiement,
                  description: d.description || 'Remboursement',
                  timestamp: new Date(d.dateDepense).getTime()
                }));

              const historiqueGlobal = [...historiquePaiements, ...historiqueRemboursements]
                .sort((a, b) => b.timestamp - a.timestamp); // Plus récent en premier

              const sortedSessions = selectedContrat.historiqueSeances 
                ? [...selectedContrat.historiqueSeances].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                : [];

              return (
                <div className="space-y-8 animate-in slide-in-from-bottom duration-300">
                  {/* Vue Impression Simplifiée (RELEVÉ COMPLET) */}
                  <div className="hidden print:block mb-8 text-black">
                    <div className="border-b-2 border-black pb-4 mb-6">
                      <h1 className="text-2xl font-bold uppercase tracking-wider mb-2">Relevé de Compte Élève</h1>
                      <div className="text-sm">
                        <p><strong>Élève :</strong> {selectedContrat.eleveNom}</p>
                        <p><strong>Contrat :</strong> {selectedContrat.numeroContrat} - {selectedContrat.permisLibelle}</p>
                        <p><strong>Date d'édition :</strong> {new Date().toLocaleDateString()}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-6 text-sm">
                      <div>
                        <h4 className="font-bold text-lg mb-2 underline">Résumé Pédagogique :</h4>
                        <ul className="list-disc pl-5 space-y-2">
                          <li><strong>Séances de conduite effectuées :</strong> {selectedContrat.nbSeancesConduite}</li>
                          {selectedContrat.nbSeancesConduiteAbsent && selectedContrat.nbSeancesConduiteAbsent > 0 ? (
                            <li className="text-red-600">
                              <strong>Séances de conduite absentes :</strong> {selectedContrat.nbSeancesConduiteAbsent}
                              {selectedContrat.datesAbsencesConduite?.length ? ` (Dates : ${selectedContrat.datesAbsencesConduite.join(', ')})` : ''}
                            </li>
                          ) : null}
                          
                          <li><strong>Séances de code effectuées :</strong> {selectedContrat.nbSeancesCode}</li>
                          {selectedContrat.nbSeancesCodeAbsent && selectedContrat.nbSeancesCodeAbsent > 0 ? (
                            <li className="text-red-600">
                              <strong>Séances de code absentes :</strong> {selectedContrat.nbSeancesCodeAbsent}
                              {selectedContrat.datesAbsencesCode?.length ? ` (Dates : ${selectedContrat.datesAbsencesCode.join(', ')})` : ''}
                            </li>
                          ) : null}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-bold text-lg mb-2 underline">Résumé Financier :</h4>
                        <ul className="list-disc pl-5 space-y-2">
                          <li><strong>Total Consommé :</strong> {selectedContrat.montantTotal?.toLocaleString()} TND</li>
                          <li>
                            <strong>Solde actuel :</strong> {selectedContrat.solde < 0 ? 'Dette de ' : 'Avance de '}
                            <strong>{Math.abs(selectedContrat.solde || 0).toLocaleString()} TND</strong>
                          </li>
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-bold text-lg mb-2 underline">Historique des Séances :</h4>
                        <table className="w-full border-collapse border border-gray-300">
                          <thead>
                            <tr className="bg-gray-100 text-left">
                              <th className="border border-gray-300 px-2 py-1">Date</th>
                              <th className="border border-gray-300 px-2 py-1">Type</th>
                              <th className="border border-gray-300 px-2 py-1">Statut Présence</th>
                              <th className="border border-gray-300 px-2 py-1">État Séance</th>
                            </tr>
                          </thead>
                          <tbody>
                            {sortedSessions.map((s, idx) => (
                              <tr key={idx}>
                                <td className="border border-gray-300 px-2 py-1">{s.date}</td>
                                <td className="border border-gray-300 px-2 py-1 font-bold">{s.type}</td>
                                <td className={`border border-gray-300 px-2 py-1 font-bold ${s.statutPresence === 'ABSENT' ? 'text-red-600' : s.statutPresence === 'PRESENT' ? 'text-green-600' : 'text-gray-600'}`}>
                                  {s.statutPresence}
                                </td>
                                <td className="border border-gray-300 px-2 py-1 text-xs">{s.statutSeance}</td>
                              </tr>
                            ))}
                            {(!selectedContrat.historiqueSeances || selectedContrat.historiqueSeances.length === 0) && (
                              <tr>
                                <td colSpan={4} className="border border-gray-300 px-2 py-4 text-center italic">Aucune séance enregistrée</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mb-4 print:hidden">
                    <h3 className="text-xl font-bold text-gray-900">Résumé Financier et Pédagogique</h3>
                    <button 
                      onClick={() => window.print()} 
                      className="flex items-center gap-2 bg-gray-900 text-white px-5 py-2.5 rounded-xl hover:bg-gray-800 transition font-bold shadow-md"
                    >
                      <Printer className="w-4 h-4" />
                      Imprimer le Relevé (PDF)
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 print:hidden">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Séances Conduite</p>
                      <div className="flex flex-col">
                        <div className="flex justify-between items-end mb-2">
                          <p className="text-3xl font-black text-gray-900">{selectedContrat.nbSeancesConduite}</p>
                          <p className="text-sm font-medium text-red-500 mb-1">{selectedContrat.nbSeancesConduiteAbsent} abs.</p>
                        </div>
                        {selectedContrat.datesAbsencesConduite && selectedContrat.datesAbsencesConduite.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {selectedContrat.datesAbsencesConduite.map((date, idx) => (
                              <span key={idx} className="px-2 py-0.5 bg-red-50 text-red-600 text-[10px] rounded font-medium border border-red-100">{date}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Séances Code</p>
                      <div className="flex flex-col">
                        <div className="flex justify-between items-end mb-2">
                          <p className="text-3xl font-black text-gray-900">{selectedContrat.nbSeancesCode}</p>
                          <p className="text-sm font-medium text-red-500 mb-1">{selectedContrat.nbSeancesCodeAbsent} abs.</p>
                        </div>
                        {selectedContrat.datesAbsencesCode && selectedContrat.datesAbsencesCode.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {selectedContrat.datesAbsencesCode.map((date, idx) => (
                              <span key={idx} className="px-2 py-0.5 bg-red-50 text-red-600 text-[10px] rounded font-medium border border-red-100">{date}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Total Consommé</p>
                      <p className="text-3xl font-black text-gray-900">{selectedContrat.montantTotal?.toLocaleString()} TND</p>
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                        {selectedContrat.solde < 0 ? 'Dette' : 'Avance'}
                      </p>
                      <p className={`text-3xl font-black ${selectedContrat.solde < 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {Math.abs(selectedContrat.solde || 0).toLocaleString()} TND
                      </p>
                    </div>
                  </div>

                  {/* Tableau Historique (Écran) */}
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden print:shadow-none print:border-none print:overflow-visible print:rounded-none print:break-before-page">
                    <div className="px-8 py-6 border-b border-gray-100 print:px-0">
                      <h3 className="text-lg font-bold text-gray-900 print:underline print:text-xl print:mb-4">Historique des Règlements</h3>
                    </div>
                    <table className="w-full print:border print:border-gray-200">
                      <thead className="bg-gray-50/50 border-b border-gray-100 print:bg-gray-100 print:border-gray-300">
                        <tr>
                          <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Date</th>
                          <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Opération</th>
                          <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Description</th>
                          <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Mode</th>
                          <th className="px-8 py-5 text-right text-xs font-bold text-gray-400 uppercase tracking-widest">Montant</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {historiqueGlobal.map((item) => (
                          <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-8 py-5 text-sm font-bold text-gray-600">{item.date}</td>
                            <td className="px-8 py-5">
                              <span className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest ${item.type === 'PAIEMENT' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {item.type}
                              </span>
                            </td>
                            <td className="px-8 py-5 font-medium text-gray-900">{item.description}</td>
                            <td className="px-8 py-5 text-sm text-gray-600 font-medium">{item.modePaiement}</td>
                            <td className="px-8 py-5 text-right">
                              <span className={`font-black ${item.type === 'PAIEMENT' ? 'text-green-600' : 'text-red-600'}`}>
                                {item.type === 'PAIEMENT' ? '+' : '-'}{item.montant?.toLocaleString()} TND
                              </span>
                            </td>
                          </tr>
                        ))}
                        {historiqueGlobal.length === 0 && (
                          <tr>
                            <td colSpan={5} className="px-8 py-12 text-center text-gray-400 italic">Aucune opération financière trouvée pour ce contrat.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Tableau Historique des Séances (Écran) */}
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden print:hidden">
                    <div className="px-8 py-6 border-b border-gray-100">
                      <h3 className="text-lg font-bold text-gray-900">Historique des Séances</h3>
                    </div>
                    <table className="w-full">
                      <thead className="bg-gray-50/50 border-b border-gray-100">
                        <tr>
                          <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Date</th>
                          <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Type</th>
                          <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Présence</th>
                          <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Statut</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {sortedSessions.map((s) => (
                          <tr key={s.id + s.type} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-8 py-5 text-sm font-bold text-gray-600">{s.date}</td>
                            <td className="px-8 py-5">
                              <span className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest ${s.type === 'CONDUITE' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                {s.type}
                              </span>
                            </td>
                            <td className="px-8 py-5">
                              <span className={`font-black ${s.statutPresence === 'PRESENT' ? 'text-green-600' : s.statutPresence === 'ABSENT' ? 'text-red-600' : 'text-gray-400'}`}>
                                {s.statutPresence}
                              </span>
                            </td>
                            <td className="px-8 py-5 text-right text-xs font-medium text-gray-500 uppercase tracking-tighter">
                              {s.statutSeance}
                            </td>
                          </tr>
                        ))}
                        {(!selectedContrat.historiqueSeances || selectedContrat.historiqueSeances.length === 0) && (
                          <tr>
                            <td colSpan={4} className="px-8 py-12 text-center text-gray-400 italic">Aucune séance trouvée pour ce contrat.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Modals */}
      <AddEleveModal isOpen={showAddEleve} onClose={() => setShowAddEleve(false)} onSuccess={loadData} />
      <AddEmployeModal isOpen={showAddEmploye} onClose={() => setShowAddEmploye(false)} onSuccess={loadData} moniteurs={moniteurs} />
      <AddVehiculeModal isOpen={showAddVehicule} onClose={() => setShowAddVehicule(false)} onSuccess={loadData} />
      <EditVehiculeModal isOpen={showEditVehicule} onClose={() => setShowEditVehicule(false)} onSuccess={loadData} vehicule={selectedVehicule} />
      <ConfirmDeleteVehiculeModal isOpen={showDeleteVehicule} onClose={() => setShowDeleteVehicule(false)} onSuccess={loadData} vehicule={selectedVehicule} />
      <AddPaiementModal
        isOpen={showAddPaiement}
        onClose={() => setShowAddPaiement(false)}
        onSuccess={() => loadData(true)}
        eleves={eleves}
        contrats={contrats}
      />
      <AddDepenseModal
        isOpen={showAddDepense}
        onClose={() => setShowAddDepense(false)}
        onSuccess={() => loadData(true)}
        eleves={eleves}
        contrats={contrats}
      />
      <ViewEleveModal isOpen={showViewEleve} onClose={() => setShowViewEleve(false)} eleve={selectedEleve} />
      <EditEleveModal isOpen={showEditEleve} onClose={() => setShowEditEleve(false)} onSuccess={loadData} eleve={selectedEleve} />
      <ConfirmArchiveModal isOpen={showArchiveEleve} onClose={() => setShowArchiveEleve(false)} onSuccess={loadData} eleve={selectedEleve} />
      <ViewEmployeModal isOpen={showViewEmploye} onClose={() => setShowViewEmploye(false)} employe={selectedEmploye} />
      <EditEmployeModal isOpen={showEditEmploye} onClose={() => setShowEditEmploye(false)} onSuccess={loadData} employe={selectedEmploye} moniteurs={moniteurs} />
      <ConfirmDeactivateModal isOpen={showDeactivateEmploye} onClose={() => setShowDeactivateEmploye(false)} onSuccess={loadData} employe={selectedEmploye} />
      {/* MODAL MODIFIER ÉLÈVE (Matching Secretary) */}
      {showEditEleve && selectedEleve && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-8 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Modifier les Informations de l'Élève</h3>
              <button onClick={() => setShowEditEleve(false)} className="text-gray-400 hover:text-gray-600"><XCircle className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleUpdateEleve} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                  <input type="text" value={editEleveForm.prenom} onChange={e => setEditEleveForm({ ...editEleveForm, prenom: e.target.value })} className={inp} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                  <input type="text" value={editEleveForm.nom} onChange={e => setEditEleveForm({ ...editEleveForm, nom: e.target.value })} className={inp} required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CIN (8 chiffres) *</label>
                <input type="text" value={editEleveForm.cin} onChange={e => setEditEleveForm({ ...editEleveForm, cin: e.target.value })} className={inp} required maxLength={8} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone (8 chiffres)</label>
                  <input type="text" value={editEleveForm.telephone} onChange={e => setEditEleveForm({ ...editEleveForm, telephone: e.target.value })} className={inp} maxLength={8} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" value={editEleveForm.email} onChange={e => setEditEleveForm({ ...editEleveForm, email: e.target.value })} className={inp} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                <input type="text" value={editEleveForm.adresse} onChange={e => setEditEleveForm({ ...editEleveForm, adresse: e.target.value })} className={inp} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date de Naissance</label>
                <input type="date" value={editEleveForm.dateNaissance} onChange={e => setEditEleveForm({ ...editEleveForm, dateNaissance: e.target.value })} className={inp} />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowEditEleve(false)} className="px-4 py-2 text-gray-600 hover:text-gray-800">Annuler</button>
                <button type="submit" disabled={eleveLoading} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
                  {eleveLoading ? 'Enregistrement...' : 'Enregistrer les Modifications'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL NOUVEAU CONTRAT (Matching Secretary) */}
      {showAddContrat && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Créer un Nouveau Contrat</h3>
              <button onClick={() => setShowAddContrat(false)} className="text-gray-400 hover:text-gray-600"><XCircle className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleCreateContrat} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sélectionner l'Élève</label>
                <select required value={contratForm.eleveId} onChange={e => setContratForm({ ...contratForm, eleveId: e.target.value })} className={inp}>
                  <option value="">Choisir un élève...</option>
                  {eleves.map(el => <option key={el.id} value={el.id}>{el.prenom} {el.nom}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type de Permis</label>
                  <select required value={contratForm.permisId} onChange={e => setContratForm({ ...contratForm, permisId: e.target.value, moniteurId: '' })} className={inp}>
                    <option value="">Sélectionner...</option>
                    {permisList.map(p => <option key={p.id} value={p.id}>{p.code} - {p.libelle}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Moniteur Conduite</label>
                  <select required value={contratForm.moniteurId} onChange={e => setContratForm({ ...contratForm, moniteurId: e.target.value })} className={inp} disabled={!contratForm.permisId}>
                    <option value="">{!contratForm.permisId ? "Choisir d'abord un permis" : "Sélectionner..."}</option>
                    {(() => {
                      const selectedP = permisList.find(p => String(p.id) === String(contratForm.permisId));
                      if (!selectedP) return [];
                      return moniteurs.filter(m => m.actif !== false && m.specialites?.includes(selectedP.libelle));
                    })().map(m => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Formateur Code</label>
                  <select value={contratForm.formateurCodeId} onChange={e => setContratForm({ ...contratForm, formateurCodeId: e.target.value })} className={inp}>
                    <option value="">Optionnel</option>
                    {formateurs.map(f => <option key={f.id} value={f.id}>{f.prenom} {f.nom}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tarif Conduite (TND)</label>
                  <input type="number" value={contratForm.tarifConduite} onChange={e => setContratForm({ ...contratForm, tarifConduite: e.target.value })} className={inp} />
                </div>
              </div>

              {(() => {
                const selectedP = permisList.find(p => String(p.id) === String(contratForm.permisId));
                const isHeavy = selectedP && selectedP.code && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedP.code.toUpperCase());
                if (!isHeavy) return null;
                return (
                  <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 mt-4">
                    <h4 className="text-sm font-bold text-yellow-800 mb-3 flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      Permis B préalable obligatoire
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-yellow-800 mb-1">Date d'obtention *</label>
                        <input type="date" value={contratForm.dateObtentionPermisB} onChange={e => setContratForm({ ...contratForm, dateObtentionPermisB: e.target.value })} required
                          className="w-full px-4 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-600 focus:border-transparent bg-white" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-yellow-800 mb-1">Numéro du Permis B</label>
                        <input type="text" value={contratForm.numeroPermisB} onChange={e => setContratForm({ ...contratForm, numeroPermisB: e.target.value })}
                          className="w-full px-4 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-600 focus:border-transparent bg-white" />
                      </div>
                    </div>
                    <p className="text-sm text-yellow-700 mt-3 font-medium">Le candidat doit détenir le permis B depuis au moins 2 ans.</p>
                  </div>
                );
              })()}
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowAddContrat(false)} className="px-4 py-2 text-gray-600 hover:text-gray-800">Annuler</button>
                <button type="submit" disabled={contratLoading} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
                  {contratLoading ? 'Création...' : 'Créer Contrat'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL MODIFIER CONTRAT (Matching Secretary) */}
      {showEditContrat && editingContrat && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Modifier le Contrat</h3>
              <button onClick={() => setShowEditContrat(false)} className="text-gray-400 hover:text-gray-600"><XCircle className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleUpdateContrat} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type de Permis</label>
                  <select required value={editContratForm.permisId} onChange={e => setEditContratForm({ ...editContratForm, permisId: e.target.value, moniteurId: '' })} className={inp}>
                    <option value="">Sélectionner...</option>
                    {permisList.map(p => <option key={p.id} value={p.id}>{p.code} - {p.libelle}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Moniteur Conduite</label>
                  <select required value={editContratForm.moniteurId} onChange={e => setEditContratForm({ ...editContratForm, moniteurId: e.target.value })} className={inp} disabled={!editContratForm.permisId}>
                    <option value="">{!editContratForm.permisId ? "Choisir d'abord un permis" : "Sélectionner..."}</option>
                    {(() => {
                      const selectedP = permisList.find(p => String(p.id) === String(editContratForm.permisId));
                      if (!selectedP) return [];
                      return moniteurs.filter(m => m.actif !== false && m.specialites?.includes(selectedP.libelle));
                    })().map(m => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
                  </select>
                  {editingContrat.moniteurId && editContratForm.moniteurId !== String(editingContrat.moniteurId) && (
                    <p className="mt-1 text-[10px] text-amber-600 font-medium">
                      ⚠️ Le changement de moniteur annulera toutes les séances de conduite futures.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Formateur Code</label>
                  <select value={editContratForm.formateurCodeId} onChange={e => setEditContratForm({ ...editContratForm, formateurCodeId: e.target.value })} className={inp}>
                    <option value="">Optionnel</option>
                    {formateurs.map(f => <option key={f.id} value={f.id}>{f.prenom} {f.nom}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tarif Conduite (TND)</label>
                  <input type="number" value={editContratForm.tarifConduite} onChange={e => setEditContratForm({ ...editContratForm, tarifConduite: e.target.value })} className={inp} />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowEditContrat(false)} className="px-4 py-2 text-gray-600 hover:text-gray-800">Annuler</button>
                <button type="submit" disabled={contratLoading} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
                  {contratLoading ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de refus de document */}
      {showRejectModal && (
        <Modal isOpen={showRejectModal} onClose={() => setShowRejectModal(false)} title="Refuser le document">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Motif du refus</label>
              <textarea
                className={inp}
                rows={3}
                placeholder="Ex: Image illisible, document périmé..."
                value={rejectMotif}
                onChange={(e) => setRejectMotif(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowRejectModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
              <button 
                onClick={handleRefuserDoc} 
                disabled={!rejectMotif}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                Confirmer le Refus
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}