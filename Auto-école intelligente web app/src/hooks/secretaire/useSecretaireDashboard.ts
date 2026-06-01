import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { eleveService, EleveDTO, inscriptionService } from '../../services/eleveService';
import { documentService, DocumentResponse } from '../../services/documentService';
import { employeService, EmployeDTO } from '../../services/employeService';
import { permisService, PermisDTO } from '../../services/permisService';
import { contratService, ContratDTO } from '../../services/contratService';
import { paiementService, PaiementDTO } from '../../services/paiementService';
import { depenseService, DepenseDTO } from '../../services/depenseService';

export type TabType = 'candidats' | 'eleves' | 'contrats' | 'paiements' | 'releve-compte';

export function useSecretaireDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('candidats');
  const [eleves, setEleves] = useState<EleveDTO[]>([]);
  const [moniteurs, setMoniteurs] = useState<EmployeDTO[]>([]);
  const [formateurs, setFormateurs] = useState<EmployeDTO[]>([]);
  const [permisList, setPermisList] = useState<PermisDTO[]>([]);
  const [contrats, setContrats] = useState<ContratDTO[]>([]);
  const [paiements, setPaiements] = useState<PaiementDTO[]>([]);
  const [depenses, setDepenses] = useState<DepenseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCandidatsDropdown, setShowCandidatsDropdown] = useState(false);
  const [showArchivedEleves, setShowArchivedEleves] = useState(false);
  const [filterName, setFilterName] = useState('');
  const [filterCin, setFilterCin] = useState('');

  // Inscription form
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

  // Contrat form modal
  const [showAddContrat, setShowAddContrat] = useState(false);
  const [contratForm, setContratForm] = useState({ 
    eleveId: '', moniteurId: '', formateurCodeId: '', permisId: '', 
    tarifConduite: '50', tarifCode: '30', dateObtentionPermisB: '' 
  });
  const [contratLoading, setContratLoading] = useState(false);

  // Edit contrat modal
  const [showEditContrat, setShowEditContrat] = useState(false);
  const [editingContrat, setEditingContrat] = useState<ContratDTO | null>(null);
  const [editContratForm, setEditContratForm] = useState({ 
    moniteurId: '', formateurCodeId: '', permisId: '', 
    tarifConduite: '', tarifCode: '' 
  });

  // Edit eleve modal
  const [showEditEleve, setShowEditEleve] = useState(false);
  const [editingEleve, setEditingEleve] = useState<EleveDTO | null>(null);
  const [editEleveForm, setEditEleveForm] = useState({ 
    prenom: '', nom: '', cin: '', telephone: '', email: '', 
    dateNaissance: '', adresse: '' 
  });
  const [eleveLoading, setEleveLoading] = useState(false);

  // Paiement form
  const [paiForm, setPaiForm] = useState({ 
    eleveId: '', contratId: '', montant: '', modePaiement: 'ESPECES', statut: 'VALIDE' 
  });
  const [eleveContrats, setEleveContrats] = useState<ContratDTO[]>([]);
  const [paiLoading, setPaiLoading] = useState(false);
  
  // Relevé de compte
  const [releveEleveId, setReleveEleveId] = useState('');
  const [releveContratId, setReleveContratId] = useState('');

  // Gestion des documents
  const [selectedEleveIdForDocs, setSelectedEleveIdForDocs] = useState('');
  const [eleveDocuments, setEleveDocuments] = useState<DocumentResponse[]>([]);
  const [docUploading, setDocUploading] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedDocToReject, setSelectedDocToReject] = useState<number | null>(null);
  const [rejectMotif, setRejectMotif] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [el, mon, form, perm, con, pai, dep] = await Promise.all([
        eleveService.getAll(), 
        employeService.getMoniteurs(), 
        employeService.getFormateurs(), 
        permisService.getAll(),
        contratService.getAll(), 
        paiementService.getAll(), 
        depenseService.getAll()
      ]);
      setEleves(el.content); 
      setMoniteurs(mon.content); 
      setFormateurs(form.content); 
      setPermisList(perm);
      setContrats(con); 
      setPaiements(pai); 
      setDepenses(dep);
    } catch (e) { 
      console.error(e); 
    } finally { 
      setLoading(false); 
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
      e.target.value = ''; 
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
    try { await documentService.download(id, filename); } catch (e) { toast.error("Erreur lors du téléchargement"); }
  };

  const handleViewDoc = async (id: number) => {
    try { await documentService.view(id); } catch (e) { toast.error("Erreur lors de la visualisation"); }
  };

  const handleValiderDoc = async (id: number) => {
    try {
      await documentService.valider(id);
      toast.success("Document validé");
      fetchDocuments(Number(selectedEleveIdForDocs));
    } catch (e) { toast.error("Erreur lors de la validation"); }
  };

  const handleRefuserDoc = async () => {
    if (!selectedDocToReject || !rejectMotif) return;
    try {
      await documentService.refuser(selectedDocToReject, rejectMotif);
      toast.success("Document refusé");
      setShowRejectModal(false);
      setRejectMotif('');
      fetchDocuments(Number(selectedEleveIdForDocs));
    } catch (e) { toast.error("Erreur lors du refus"); }
  };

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

    const selectedPermis = permisList.find(p => String(p.id) === String(inscForm.permisId));
    if (inscForm.dateNaissance && selectedPermis) {
      const birthDate = new Date(inscForm.dateNaissance);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) { age--; }
      if (selectedPermis.ageMinimum && age < selectedPermis.ageMinimum) {
        toast.error(`L'élève n'a pas l'âge légal requis (${selectedPermis.ageMinimum} ans minimum) pour le permis ${selectedPermis.libelle}.`);
        return;
      }
    }

    const isPermisLourd = selectedPermis && selectedPermis.code && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedPermis.code.toUpperCase());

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
        prenom: '', nom: '', cin: '', telephone: '', email: '', 
        dateNaissance: '', adresse: '', login: '', motDePasse: '', 
        moniteurId: '', formateurCodeId: '', permisId: '', 
        tarifConduite: '50', tarifCode: '30', avance: '', 
        dateObtentionPermisB: '',
        dejaInscrit: false, soldeInitial: '0', dateInscriptionReelle: '', dateDebutContrat: '', statutInitial: 'EN_FORMATION'
      });
      toast.success('Candidat inscrit avec succès !'); 
      loadData();
    } catch (err: any) { 
      toast.error(err.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally { setInscLoading(false); }
  };

  const handleCreateContrat = async (e: React.FormEvent) => {
    e.preventDefault(); 

    const eleve = eleves.find(el => String(el.id) === String(contratForm.eleveId));
    const selectedPermis = permisList.find(p => String(p.id) === String(contratForm.permisId));

    if (eleve && eleve.dateNaissance && selectedPermis) {
      const birthDate = new Date(eleve.dateNaissance);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) { age--; }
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

      });
      setShowAddContrat(false);
      setContratForm({ 
        eleveId: '', moniteurId: '', formateurCodeId: '', permisId: '', 
        tarifConduite: '50', tarifCode: '30', dateObtentionPermisB: '' 
      });
      toast.success('Contrat créé avec succès !'); 
      loadData();
    } catch (err: any) { 
      toast.error(err.response?.data?.message || 'Erreur lors de la création du contrat');
    } finally { setContratLoading(false); }
  };

  const openEditContrat = (c: ContratDTO) => {
    setEditingContrat(c);
    setEditContratForm({ 
      moniteurId: String(c.moniteurId || ''), 
      formateurCodeId: String(c.formateurCodeId || ''), 
      permisId: String(c.permisId || ''), 
      tarifConduite: String(c.tarifSeanceConduite || '50'), 
      tarifCode: String(c.tarifSeanceCode || '30') 
    });
    setShowEditContrat(true);
  };

  const handleEditContrat = async (e: React.FormEvent) => {
    e.preventDefault(); 
    if (!editingContrat) return; 
    setContratLoading(true);
    try {
      await contratService.update(editingContrat.id, {
        eleveId: editingContrat.eleveId, moniteurId: Number(editContratForm.moniteurId),
        formateurCodeId: editContratForm.formateurCodeId ? Number(editContratForm.formateurCodeId) : undefined,
        permisId: Number(editContratForm.permisId),
        tarifSeanceConduite: Number(editContratForm.tarifConduite), tarifSeanceCode: Number(editContratForm.tarifCode),
      });
      setShowEditContrat(false); 
      toast.success('Contrat modifié !'); 
      loadData();
    } catch (err: any) { 
      toast.error(err.response?.data?.message || 'Erreur lors de la modification du contrat'); 
    } finally { setContratLoading(false); }
  };

  const handleTerminate = async (id: number) => {
    if (!confirm('Terminer ce contrat ? Cette action est irréversible.')) return;
    try { 
      await contratService.terminate(id); 
      toast.success('Contrat terminé'); 
      loadData(); 
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de la clôture du contrat'); }
  };

  const handleArchive = async (id: number) => {
    if (!confirm('Archiver ce contrat ?')) return;
    try { 
      await contratService.archive(id); 
      toast.success('Contrat archivé'); 
      loadData(); 
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de l\'archivage du contrat'); }
  };

  useEffect(() => {
    if (paiForm.eleveId) { 
      contratService.getByEleve(Number(paiForm.eleveId)).then(c => setEleveContrats(c.filter(x => !x.termine))); 
    } else { setEleveContrats([]); }
  }, [paiForm.eleveId]);

  const handlePaiement = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setPaiLoading(true);
    try {
      await paiementService.create({
        eleveId: Number(paiForm.eleveId), contratId: Number(paiForm.contratId),
        montant: Number(paiForm.montant), modePaiement: paiForm.modePaiement,
        statut: paiForm.modePaiement === 'CHEQUE' ? paiForm.statut : 'VALIDE'
      });
      setPaiForm({ eleveId: '', contratId: '', montant: '', modePaiement: 'ESPECES', statut: 'VALIDE' });
      toast.success('Paiement enregistré !'); 
      loadData();
    } catch (err: any) { 
      toast.error(err.response?.data?.message || 'Erreur lors de l\'enregistrement du paiement'); 
    } finally { setPaiLoading(false); }
  };

  const handleValiderPaiement = async (id: number) => {
    try {
      await paiementService.valider(id);
      toast.success('Paiement validé avec succès !');
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la validation du paiement');
    }
  };

  const openEditEleve = (el: EleveDTO) => {
    setEditingEleve(el);
    setEditEleveForm({
      prenom: el.prenom, nom: el.nom, cin: el.cin,
      telephone: el.telephone || '', email: el.email || '',
      dateNaissance: el.dateNaissance ? el.dateNaissance.split('T')[0] : '',
      adresse: el.adresse || ''
    });
    setShowEditEleve(true);
  };

  const handleUpdateEleve = async (e: React.FormEvent) => {
    e.preventDefault(); 
    if (!editingEleve) return;
    setEleveLoading(true);
    try {
      await eleveService.update(editingEleve.id, editEleveForm);
      setShowEditEleve(false); 
      toast.success('Élève modifié avec succès !'); 
      loadData();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de la modification'); }
    finally { setEleveLoading(false); }
  };

  const handleArchiveEleve = async (id: number) => {
    if (!confirm('Voulez-vous vraiment archiver cet élève ?')) return;
    try {
      await eleveService.archiver(id);
      toast.success('Élève archivé avec succès !'); 
      loadData();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de l\'archivage'); }
  };

  const handleReactivateEleve = async (id: number) => {
    if (!confirm('Voulez-vous vraiment réactiver cet élève ?')) return;
    try {
      await eleveService.reactiver(id);
      toast.success('Élève réactivé avec succès !');
      loadData();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de la réactivation'); }
  };

  return {
    activeTab, setActiveTab,
    eleves, moniteurs, formateurs, permisList, contrats, paiements, depenses,
    loading,
    showCandidatsDropdown, setShowCandidatsDropdown,
    showArchivedEleves, setShowArchivedEleves,
    filterName, setFilterName,
    filterCin, setFilterCin,
    
    // Inscription
    inscForm, setInscForm,
    inscLoading, handleInscription,

    // Contrat
    showAddContrat, setShowAddContrat,
    contratForm, setContratForm,
    contratLoading, handleCreateContrat,
    showEditContrat, setShowEditContrat,
    editingContrat, openEditContrat,
    editContratForm, setEditContratForm,
    handleEditContrat,
    handleTerminate,
    handleArchive,

    // Eleve
    showEditEleve, setShowEditEleve,
    editingEleve, openEditEleve,
    editEleveForm, setEditEleveForm,
    eleveLoading, handleUpdateEleve,
    handleArchiveEleve, handleReactivateEleve,

    // Paiement
    paiForm, setPaiForm,
    eleveContrats,
    paiLoading, handlePaiement, handleValiderPaiement,

    // Relevé
    releveEleveId, setReleveEleveId,
    releveContratId, setReleveContratId,

    // Documents
    selectedEleveIdForDocs, setSelectedEleveIdForDocs,
    eleveDocuments, docUploading,
    fetchDocuments, handleFileUpload, handleDeleteDocument,
    handleDownload, handleViewDoc, handleValiderDoc,
    showRejectModal, setShowRejectModal,
    selectedDocToReject, setSelectedDocToReject,
    rejectMotif, setRejectMotif, handleRefuserDoc,
    
    loadData
  };
}
