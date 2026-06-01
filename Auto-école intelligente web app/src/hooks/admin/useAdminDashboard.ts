import { useState, useEffect } from 'react';
import { toast } from 'sonner';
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

export type TabType = 'dashboard' | 'planning' | 'inscriptions' | 'liste-eleves' | 'contrats' | 'employes' | 'vehicules' | 'finances' | 'releve-compte';

export function useAdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [eleves, setEleves] = useState<EleveDTO[]>([]);
  const [moniteurs, setMoniteurs] = useState<EmployeDTO[]>([]);
  const [formateurs, setFormateurs] = useState<EmployeDTO[]>([]);
  const [secretaires, setSecretaires] = useState<EmployeDTO[]>([]);
  const [vehicules, setVehicules] = useState<VehiculeDTO[]>([]);
  const [paiements, setPaiements] = useState<PaiementDTO[]>([]);
  const [depenses, setDepenses] = useState<DepenseDTO[]>([]);
  const [permisList, setPermisList] = useState<PermisDTO[]>([]);
  const [contrats, setContrats] = useState<ContratDTO[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & State
  const [showArchived, setShowArchived] = useState(false);
  const [showCandidatsDropdown, setShowCandidatsDropdown] = useState(false);
  const [showArchivedEleves, setShowArchivedEleves] = useState(false);
  const [filterName, setFilterName] = useState('');
  const [filterCin, setFilterCin] = useState('');
  const [activeFinanceTab, setActiveFinanceTab] = useState<'revenus' | 'depenses'>('revenus');

  // Inscription
  const [inscForm, setInscForm] = useState({
    prenom: '', nom: '', cin: '', telephone: '', email: '',
    dateNaissance: '', adresse: '', login: '', motDePasse: '',
    moniteurId: '', formateurCodeId: '', permisId: '',
    tarifConduite: '50', tarifCode: '30', avance: '',
    dateObtentionPermisB: '',
    // Historique
    dejaInscrit: false,
    soldeInitial: '0',
    dateInscriptionReelle: '',
    dateDebutContrat: '',
    statutInitial: 'EN_FORMATION'
  });
  const [inscLoading, setInscLoading] = useState(false);

  // Contracts
  const [showAddContrat, setShowAddContrat] = useState(false);
  const [contratForm, setContratForm] = useState({ eleveId: '', moniteurId: '', formateurCodeId: '', permisId: '', tarifConduite: '50', tarifCode: '30', dateObtentionPermisB: '' });
  const [contratLoading, setContratLoading] = useState(false);
  const [showEditContrat, setShowEditContrat] = useState(false);
  const [editingContrat, setEditingContrat] = useState<ContratDTO | null>(null);
  const [editContratForm, setEditContratForm] = useState({ moniteurId: '', formateurCodeId: '', permisId: '', tarifConduite: '', tarifCode: '' });

  // Eleve
  const [showAddEleve, setShowAddEleve] = useState(false);
  const [selectedEleve, setSelectedEleve] = useState<EleveDTO | null>(null);
  const [showViewEleve, setShowViewEleve] = useState(false);
  const [showEditEleve, setShowEditEleve] = useState(false);
  const [showArchiveEleve, setShowArchiveEleve] = useState(false);
  const [editEleveForm, setEditEleveForm] = useState({ prenom: '', nom: '', cin: '', telephone: '', email: '', dateNaissance: '', adresse: '' });
  const [eleveLoading, setEleveLoading] = useState(false);

  // Employe
  const [showAddEmploye, setShowAddEmploye] = useState(false);
  const [selectedEmploye, setSelectedEmploye] = useState<EmployeDTO | null>(null);
  const [showViewEmploye, setShowViewEmploye] = useState(false);
  const [showEditEmploye, setShowEditEmploye] = useState(false);
  const [showDeactivateEmploye, setShowDeactivateEmploye] = useState(false);

  // Vehicule
  const [showAddVehicule, setShowAddVehicule] = useState(false);
  const [selectedVehicule, setSelectedVehicule] = useState<VehiculeDTO | null>(null);
  const [showEditVehicule, setShowEditVehicule] = useState(false);
  const [showDeleteVehicule, setShowDeleteVehicule] = useState(false);

  // Finances
  const [showAddPaiement, setShowAddPaiement] = useState(false);
  const [showAddDepense, setShowAddDepense] = useState(false);

  // Documents
  const [selectedEleveIdForDocs, setSelectedEleveIdForDocs] = useState('');
  const [eleveDocuments, setEleveDocuments] = useState<DocumentResponse[]>([]);
  const [docUploading, setDocUploading] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedDocToReject, setSelectedDocToReject] = useState<number | null>(null);
  const [rejectMotif, setRejectMotif] = useState('');

  // Relevé
  const [releveEleveId, setReleveEleveId] = useState('');
  const [releveContratId, setReleveContratId] = useState('');

  const loadData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const [statsData, elevesData, moniteursData, formateursData, secretairesData, vehiculesData, paiementsData, depensesData, permisData, contratsData] =
        await Promise.all([
          statsService.getDashboardStats(),
          eleveService.getAll(),
          employeService.getMoniteurs(!showArchived),
          employeService.getFormateurs(!showArchived),
          employeService.getSecretaires(!showArchived),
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
      toast.error("Erreur lors du chargement des données");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [showArchived]);

  const handleInscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inscForm.cin && (inscForm.cin.length !== 8 || !/^\d{8}$/.test(inscForm.cin))) {
      toast.error('Le CIN doit comporter exactement 8 chiffres.');
      return;
    }
    const selectedPermis = permisList.find(p => p.id === Number(inscForm.permisId));
    if (inscForm.dateNaissance && selectedPermis) {
      const birthDate = new Date(inscForm.dateNaissance);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
      if (selectedPermis.ageMinimum && age < selectedPermis.ageMinimum) {
        toast.error(`L'élève n'a pas l'âge légal requis (${selectedPermis.ageMinimum} ans minimum) pour le permis ${selectedPermis.libelle}.`);
        return;
      }
    }
    const isPermisLourd = selectedPermis && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedPermis.code.toUpperCase());
    setInscLoading(true);
    try {
      await inscriptionService.inscrire({
        ...inscForm,
        moniteurId: Number(inscForm.moniteurId),
        formateurCodeId: inscForm.formateurCodeId ? Number(inscForm.formateurCodeId) : undefined,
        permisId: Number(inscForm.permisId),
        tarifSeanceConduite: Number(inscForm.tarifConduite),
        tarifSeanceCode: Number(inscForm.tarifCode),
        avance: Number(inscForm.avance),
        dateObtentionPermisB: isPermisLourd ? inscForm.dateObtentionPermisB : undefined,

        // Champs historiques
        dejaInscrit: inscForm.dejaInscrit,
        soldeInitial: Number(inscForm.soldeInitial),
        dateInscriptionReelle: inscForm.dateInscriptionReelle || undefined,
        dateDebutContrat: inscForm.dateDebutContrat || undefined,
        statutInitial: inscForm.statutInitial
      });
      setInscForm({
        prenom: '', nom: '', cin: '', telephone: '', email: '', dateNaissance: '', adresse: '', login: '', motDePasse: '', moniteurId: '', formateurCodeId: '', permisId: '', tarifConduite: '50', tarifCode: '30', avance: '', dateObtentionPermisB: '',
        dejaInscrit: false, soldeInitial: '0', dateInscriptionReelle: '', dateDebutContrat: '', statutInitial: 'EN_FORMATION'
      });
      toast.success('Candidat inscrit avec succès !'); loadData();
      setActiveTab('liste-eleves');
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de l\'inscription'); } finally { setInscLoading(false); }
  };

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
    setEleveLoading(true);
    try {
      await eleveService.update(selectedEleve.id, editEleveForm);
      setShowEditEleve(false); toast.success('Élève modifié avec succès !'); loadData();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de la modification'); }
    finally { setEleveLoading(false); }
  };

  const handleCreateContrat = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedPermis = permisList.find(p => String(p.id) === String(contratForm.permisId));
    const isPermisLourd = selectedPermis && selectedPermis.code && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedPermis.code.toUpperCase());
    setContratLoading(true);
    try {
      await contratService.create({
        eleveId: Number(contratForm.eleveId), moniteurId: Number(contratForm.moniteurId),
        formateurCodeId: contratForm.formateurCodeId ? Number(contratForm.formateurCodeId) : undefined,
        permisId: Number(contratForm.permisId),
        tarifSeanceConduite: Number(contratForm.tarifConduite), tarifSeanceCode: Number(contratForm.tarifCode),
        dateObtentionPermisB: isPermisLourd ? contratForm.dateObtentionPermisB : undefined,

      });
      setShowAddContrat(false);
      setContratForm({ eleveId: '', moniteurId: '', formateurCodeId: '', permisId: '', tarifConduite: '50', tarifCode: '30', dateObtentionPermisB: '' });
      toast.success('Contrat créé avec succès !'); loadData();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); } finally { setContratLoading(false); }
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
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); } finally { setContratLoading(false); }
  };

  const handleTerminateContrat = async (id: number) => {
    if (!confirm('Terminer ce contrat ?')) return;
    try { await contratService.terminate(id); toast.success('Contrat terminé'); loadData(); }
    catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const handleArchiveContrat = async (id: number) => {
    if (!confirm('Archiver ce contrat ?')) return;
    try { await contratService.archive(id); toast.success('Contrat archivé'); loadData(); }
    catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const handleArchiveEleve = async (id: number) => {
    try { await eleveService.archiver(id); toast.success('Élève archivé'); loadData(); }
    catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const handleReactivateEleve = async (id: number) => {
    try { await eleveService.reactiver(id); toast.success('Élève réactivé'); loadData(); }
    catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const handleReactivateEmploye = async (id: number, role: string) => {
    try { await employeService.reactivate(id, role); toast.success('Employé réactivé !'); loadData(); }
    catch (error) { toast.error('Erreur lors de la réactivation'); }
  };

  const handleDeleteDepense = async (id: number) => {
    if (!confirm('Supprimer cette dépense ?')) return;
    try { await depenseService.delete(id); toast.success('Dépense supprimée !'); loadData(true); }
    catch (error) { toast.error('Erreur lors de la suppression'); }
  };

  const handleValiderPaiement = async (id: number) => {
    try {
      await paiementService.valider(id);
      toast.success('Paiement validé avec succès !');
      loadData(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la validation du paiement');
    }
  };

  // Documents
  const fetchDocuments = async (eleveId: number) => {
    try { const docs = await documentService.getByEleve(eleveId); setEleveDocuments(docs); }
    catch (e) { toast.error("Erreur documents"); }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0];
    if (!file || !selectedEleveIdForDocs) return;
    setDocUploading(true);
    try { await documentService.upload(Number(selectedEleveIdForDocs), file, type); toast.success('Téléchargé'); fetchDocuments(Number(selectedEleveIdForDocs)); }
    catch (e) { toast.error("Erreur envoi"); } finally { setDocUploading(false); e.target.value = ''; }
  };

  const handleDeleteDocument = async (id: number) => {
    if (!confirm("Supprimer ce document ?")) return;
    try { await documentService.delete(id); toast.success("Supprimé"); fetchDocuments(Number(selectedEleveIdForDocs)); }
    catch (e) { toast.error("Erreur"); }
  };

  const handleDownload = async (id: number, filename: string) => { try { await documentService.download(id, filename); } catch (e) { toast.error("Erreur"); } };
  const handleViewDoc = async (id: number) => { try { await documentService.view(id); } catch (e) { toast.error("Erreur"); } };
  const handleValiderDoc = async (id: number) => {
    try { await documentService.valider(id); toast.success("Validé"); fetchDocuments(Number(selectedEleveIdForDocs)); }
    catch (e) { toast.error("Erreur"); }
  };
  const handleRefuserDoc = async () => {
    if (!selectedDocToReject || !rejectMotif) return;
    try { await documentService.refuser(selectedDocToReject, rejectMotif); toast.success("Refusé"); setShowRejectModal(false); setRejectMotif(''); fetchDocuments(Number(selectedEleveIdForDocs)); }
    catch (e) { toast.error("Erreur"); }
  };

  return {
    activeTab, setActiveTab, stats, eleves, moniteurs, formateurs, secretaires, vehicules, paiements, depenses, permisList, contrats, loading,
    showArchived, setShowArchived, showCandidatsDropdown, setShowCandidatsDropdown, showArchivedEleves, setShowArchivedEleves, filterName, setFilterName, filterCin, setFilterCin,
    activeFinanceTab, setActiveFinanceTab,
    inscForm, setInscForm, inscLoading, handleInscription,
    showAddContrat, setShowAddContrat, contratForm, setContratForm, contratLoading, handleCreateContrat, showEditContrat, setShowEditContrat, editingContrat, openEditContrat, editContratForm, setEditContratForm, handleUpdateContrat, handleTerminateContrat, handleArchiveContrat,
    showAddEleve, setShowAddEleve,
    selectedEleve, setSelectedEleve, showViewEleve, setShowViewEleve, showEditEleve, setShowEditEleve, showArchiveEleve, setShowArchiveEleve, editEleveForm, setEditEleveForm, eleveLoading, handleUpdateEleve, openEditEleve, handleArchiveEleve, handleReactivateEleve,
    showAddEmploye, setShowAddEmploye, selectedEmploye, setSelectedEmploye, showViewEmploye, setShowViewEmploye, showEditEmploye, setShowEditEmploye, showDeactivateEmploye, setShowDeactivateEmploye, handleReactivateEmploye,
    showAddVehicule, setShowAddVehicule, selectedVehicule, setSelectedVehicule, showEditVehicule, setShowEditVehicule, showDeleteVehicule, setShowDeleteVehicule,
    showAddPaiement, setShowAddPaiement, showAddDepense, setShowAddDepense, handleDeleteDepense, handleValiderPaiement,
    selectedEleveIdForDocs, setSelectedEleveIdForDocs, eleveDocuments, docUploading, fetchDocuments, handleFileUpload, handleDeleteDocument, handleDownload, handleViewDoc, handleValiderDoc, showRejectModal, setShowRejectModal, setSelectedDocToReject, rejectMotif, setRejectMotif, handleRefuserDoc,
    releveEleveId, setReleveEleveId, releveContratId, setReleveContratId,
    loadData
  };
}
