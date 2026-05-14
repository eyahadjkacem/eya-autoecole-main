import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Header } from '../shared/Header';
import { Modal } from '../shared/Modal';
import { Plus, Upload, DollarSign, Users, FileText, Edit, XCircle, CheckCircle, Eye, Printer, FileStack, ChevronDown, Trash2, RefreshCw, User, Mail, Phone, CreditCard, Calendar, Shield, Lock, Award, UserPlus, UserCheck, Download, MapPin } from 'lucide-react';
import { eleveService, EleveDTO, inscriptionService } from '../../services/eleveService';
import { documentService, DocumentResponse } from '../../services/documentService';
import { employeService, EmployeDTO } from '../../services/employeService';
import { permisService, PermisDTO } from '../../services/permisService';
import { contratService, ContratDTO } from '../../services/contratService';
import { paiementService, PaiementDTO } from '../../services/paiementService';
import { depenseService, DepenseDTO } from '../../services/depenseService';
import { MobileEleveCard } from '../mobile/MobileEleveCard';
import { MobileContratCard } from '../mobile/MobileContratCard';
import { MobilePaiementCard } from '../mobile/MobileFinanceCard';
import { MobileTab } from '../mobile/MobileNavigation';

type TabType = 'candidats' | 'eleves' | 'contrats' | 'paiements' | 'releve-compte';

export function SecretaireDashboard() {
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
  const [inscForm, setInscForm] = useState({ prenom: '', nom: '', cin: '', telephone: '', email: '', dateNaissance: '', adresse: '', login: '', motDePasse: '', moniteurId: '', formateurCodeId: '', permisId: '', tarifConduite: '50', tarifCode: '30', avance: '', dateObtentionPermisB: '', numeroPermisB: '' });
  const [inscLoading, setInscLoading] = useState(false);

  // Contrat form modal
  const [showAddContrat, setShowAddContrat] = useState(false);
  const [contratForm, setContratForm] = useState({ eleveId: '', moniteurId: '', formateurCodeId: '', permisId: '', tarifConduite: '50', tarifCode: '30', dateObtentionPermisB: '', numeroPermisB: '' });
  const [contratLoading, setContratLoading] = useState(false);

  // Edit contrat modal
  const [showEditContrat, setShowEditContrat] = useState(false);
  const [editingContrat, setEditingContrat] = useState<ContratDTO | null>(null);
  const [editContratForm, setEditContratForm] = useState({ moniteurId: '', formateurCodeId: '', permisId: '', tarifConduite: '', tarifCode: '' });

  // Edit eleve modal
  const [showEditEleve, setShowEditEleve] = useState(false);
  const [editingEleve, setEditingEleve] = useState<EleveDTO | null>(null);
  const [editEleveForm, setEditEleveForm] = useState({ prenom: '', nom: '', cin: '', telephone: '', email: '', dateNaissance: '', adresse: '' });
  const [eleveLoading, setEleveLoading] = useState(false);

  // Paiement form
  const [paiForm, setPaiForm] = useState({ eleveId: '', contratId: '', montant: '', modePaiement: 'ESPECES' });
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
        eleveService.getAll(), employeService.getMoniteurs(), employeService.getFormateurs(), permisService.getAll(),
        contratService.getAll(), paiementService.getAll(), depenseService.getAll()
      ]);
      setEleves(el.content); setMoniteurs(mon.content); setFormateurs(form.content); setPermisList(perm);
      setContrats(con); setPaiements(pai); setDepenses(dep);
    } catch (e) { console.error(e); } finally { setLoading(false); }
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
    const selectedPermis = permisList.find(p => String(p.id) === String(inscForm.permisId));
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

    const isPermisLourd = selectedPermis && selectedPermis.code && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedPermis.code.toUpperCase());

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
    } catch (err: any) { 
      toast.error(err.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally { setInscLoading(false); }
  };

  // === Create Contrat ===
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

  // === Edit Contrat ===
  const openEditContrat = (c: ContratDTO) => {
    setEditingContrat(c);
    setEditContratForm({ moniteurId: String(c.moniteurId || ''), formateurCodeId: String(c.formateurCodeId || ''), permisId: String(c.permisId || ''), tarifConduite: String(c.tarifSeanceConduite || '50'), tarifCode: String(c.tarifSeanceCode || '30') });
    setShowEditContrat(true);
  };
  const handleEditContrat = async (e: React.FormEvent) => {
    e.preventDefault(); if (!editingContrat) return; setContratLoading(true);
    try {
      await contratService.update(editingContrat.id, {
        eleveId: editingContrat.eleveId, moniteurId: Number(editContratForm.moniteurId),
        formateurCodeId: editContratForm.formateurCodeId ? Number(editContratForm.formateurCodeId) : undefined,
        permisId: Number(editContratForm.permisId),
        tarifSeanceConduite: Number(editContratForm.tarifConduite), tarifSeanceCode: Number(editContratForm.tarifCode),
      });
      setShowEditContrat(false); toast.success('Contrat modifié !'); loadData();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de la modification du contrat'); } finally { setContratLoading(false); }
  };

  // === Terminate Contrat ===
  const handleTerminate = async (id: number) => {
    if (!confirm('Terminer ce contrat ? Cette action est irréversible.')) return;
    try { await contratService.terminate(id); toast.success('Contrat terminé'); loadData(); }
    catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de la clôture du contrat'); }
  };

  // === Paiement ===
  useEffect(() => {
    if (paiForm.eleveId) { contratService.getByEleve(Number(paiForm.eleveId)).then(c => setEleveContrats(c.filter(x => !x.termine))); }
    else { setEleveContrats([]); }
  }, [paiForm.eleveId]);

  const handlePaiement = async (e: React.FormEvent) => {
    e.preventDefault(); setPaiLoading(true);
    try {
      await paiementService.create({
        eleveId: Number(paiForm.eleveId), contratId: Number(paiForm.contratId),
        montant: Number(paiForm.montant), modePaiement: paiForm.modePaiement,
      });
      setPaiForm({ eleveId: '', contratId: '', montant: '', modePaiement: 'ESPECES' });
      toast.success('Paiement enregistré !'); loadData();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de l\'enregistrement du paiement'); } finally { setPaiLoading(false); }
  };

  // === Edit Eleve ===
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
    e.preventDefault(); if (!editingEleve) return;
    setEleveLoading(true);
    try {
      await eleveService.update(editingEleve.id, editEleveForm);
      setShowEditEleve(false); toast.success('Élève modifié avec succès !'); loadData();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de la modification'); }
    finally { setEleveLoading(false); }
  };

  const handleArchiveEleve = async (id: number) => {
    if (!confirm('Voulez-vous vraiment archiver cet élève ?')) return;
    try {
      await eleveService.archiver(id);
      toast.success('Élève archivé avec succès !'); loadData();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur lors de l\'archivage'); }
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

  const statusColor = (statut: string) => {
    switch (statut) {
      case 'EN_FORMATION': return 'bg-green-100 text-green-700';
      case 'CODE_REUSSI': return 'bg-blue-100 text-blue-700';
      case 'PERMIS_OBTENU': return 'bg-purple-100 text-purple-700';
      case 'ARCHIVE': return 'bg-gray-100 text-gray-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  const inp = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 transition-all duration-300 outline-none text-gray-700 placeholder-gray-400 shadow-sm";

  const tabs: MobileTab[] = [
    { id: 'candidats', label: 'Candidats', icon: UserPlus },
    { id: 'eleves', label: 'Liste Élèves', icon: Users },
    { id: 'contrats', label: 'Contrats', icon: FileText },
    { id: 'paiements', label: 'Finances', icon: DollarSign },
    { id: 'releve-compte', label: 'Relevé', icon: FileStack },
  ];

  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <div className="print:hidden">
        <Header title="Espace Secrétaire" role="Secrétaire" />
      </div>
      <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="print:hidden">
        <Header 
          title="Espace Secrétaire" 
          role="Secrétaire" 
          tabs={tabs}
          activeTab={activeTab}
          onTabSelect={(id) => setActiveTab(id as TabType)}
        />
      </div>

      <div className="bg-white border-b print:hidden hidden md:block">
        <div className="container mx-auto px-6">
          <div className="flex gap-1">
            {/* Menu Candidats avec Hover Dropdown */}
            <div
              className="relative group"
              onMouseEnter={() => setShowCandidatsDropdown(true)}
              onMouseLeave={() => setShowCandidatsDropdown(false)}
            >
              <button
                className={`flex items-center gap-2 px-6 py-4 font-medium transition ${['candidats', 'eleves', 'contrats', 'releve-compte'].includes(activeTab)
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                <Users className="w-5 h-5" />
                Candidats
                <ChevronDown className={`w-4 h-4 ml-1 transition-transform ${showCandidatsDropdown ? 'rotate-180' : ''}`} />
              </button>

              <div className={`absolute left-0 w-56 bg-white shadow-xl rounded-b-xl border border-gray-100 z-50 transition-all duration-200 ${showCandidatsDropdown ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'
                }`}>
                <button
                  onClick={() => { setActiveTab('candidats'); setShowCandidatsDropdown(false); }}
                  className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition"
                >
                  Inscriptions
                </button>
                <button
                  onClick={() => { setActiveTab('eleves'); setShowCandidatsDropdown(false); }}
                  className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition"
                >
                  Liste des Élèves
                </button>
                <button
                  onClick={() => { setActiveTab('contrats'); setShowCandidatsDropdown(false); }}
                  className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition"
                >
                  Contrats
                </button>
                <button
                  onClick={() => { setActiveTab('releve-compte'); setShowCandidatsDropdown(false); }}
                  className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition"
                >
                  Relevé Élève
                </button>
              </div>
            </div>

            {tabs.filter(t => !['candidats', 'eleves', 'contrats', 'releve-compte'].includes(t.id)).map((tab) => {
              const Icon = tab.icon; return (
                <button key={tab.id} onClick={() => { setActiveTab(tab.id as TabType); }}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition ${activeTab === tab.id ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-600 hover:text-gray-900'}`}>
                  <Icon className="w-5 h-5" />{tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">


        {/* ===== CANDIDATS ===== */}
        {activeTab === 'candidats' && (
          <div className="max-w-6xl mx-auto animate-fadeIn">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-purple-100 rounded-2xl text-purple-600">
                <UserCheck className="w-8 h-8" />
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
                  <User className="w-4 h-4 text-purple-600" />
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Informations Personnelles</h3>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Prénom *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                        <User className="w-4 h-4" />
                      </div>
                      <input type="text" required value={inscForm.prenom} onChange={e => setInscForm(p => ({ ...p, prenom: e.target.value }))} className={`${inp} pl-11`} placeholder="Prénom" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Nom *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                        <User className="w-4 h-4" />
                      </div>
                      <input type="text" required value={inscForm.nom} onChange={e => setInscForm(p => ({ ...p, nom: e.target.value }))} className={`${inp} pl-11`} placeholder="Nom" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">CIN *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <input type="text" required value={inscForm.cin} onChange={e => setInscForm(p => ({ ...p, cin: e.target.value }))} className={`${inp} pl-11`} placeholder="8 chiffres" maxLength={8} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Téléphone</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                        <Phone className="w-4 h-4" />
                      </div>
                      <input type="tel" value={inscForm.telephone} onChange={e => setInscForm(p => ({ ...p, telephone: e.target.value }))} className={`${inp} pl-11`} placeholder="8 chiffres" maxLength={8} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Email</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input type="email" value={inscForm.email} onChange={e => setInscForm(p => ({ ...p, email: e.target.value }))} className={`${inp} pl-11`} placeholder="exemple@mail.com" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Date de Naissance</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <input type="date" value={inscForm.dateNaissance} onChange={e => setInscForm(p => ({ ...p, dateNaissance: e.target.value }))} className={`${inp} pl-11`} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Adresse</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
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
                  <Shield className="w-4 h-4 text-purple-600" />
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Paramètres de Formation</h3>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Identifiant (Login) *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                        <User className="w-4 h-4" />
                      </div>
                      <input type="text" required value={inscForm.login} onChange={e => setInscForm(p => ({ ...p, login: e.target.value }))} className={`${inp} pl-11`} placeholder="amira.benali" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Mot de passe *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input type="password" required value={inscForm.motDePasse} onChange={e => setInscForm(p => ({ ...p, motDePasse: e.target.value }))} className={`${inp} pl-11`} placeholder="••••••••" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Type de Permis *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                        <Award className="w-4 h-4" />
                      </div>
                      <select required value={inscForm.permisId} onChange={e => setInscForm(p => ({ ...p, permisId: e.target.value, moniteurId: '' }))} className={`${inp} pl-11 appearance-none`}>
                        <option value="">Choisir...</option>
                        {permisList.map(p => <option key={p.id} value={p.id}>{p.code} - {p.libelle}</option>)}
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Moniteur Conduite *</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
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
                    <div className="mx-8 mb-8 p-6 bg-amber-50 rounded-2xl border border-amber-100 animate-in slide-in-from-top-2 duration-300">
                      <h4 className="text-sm font-bold text-amber-800 mb-4 flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        Vérification Préalable (Permis B)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-amber-800 uppercase ml-1">Date d'obtention *</label>
                          <input type="date" value={inscForm.dateObtentionPermisB} onChange={e => setInscForm(p => ({ ...p, dateObtentionPermisB: e.target.value }))} required
                            className="w-full px-4 py-2 bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none transition-all" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-amber-800 uppercase ml-1">Numéro du Permis B</label>
                          <input type="text" value={inscForm.numeroPermisB} onChange={e => setInscForm(p => ({ ...p, numeroPermisB: e.target.value }))}
                            className="w-full px-4 py-2 bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none transition-all" placeholder="N° Permis" />
                        </div>
                      </div>
                      <p className="text-xs text-amber-600 mt-4 font-medium italic">Le candidat doit obligatoirement détenir le permis B depuis au moins 2 ans.</p>
                    </div>
                  );
                })()}

                <div className="px-8 pb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Formateur Code</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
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
                  <DollarSign className="w-4 h-4 text-purple-600" />
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Conditions Financières</h3>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Tarif Conduite (TND)</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <input type="number" step="0.001" value={inscForm.tarifConduite} onChange={e => setInscForm(p => ({ ...p, tarifConduite: e.target.value }))} className={`${inp} pl-11`} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Tarif Code (TND)</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <input type="number" step="0.001" value={inscForm.tarifCode} onChange={e => setInscForm(p => ({ ...p, tarifCode: e.target.value }))} className={`${inp} pl-11`} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Montant Avancé (TND)</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <input type="number" value={inscForm.avance} onChange={e => setInscForm(p => ({ ...p, avance: e.target.value }))} className={`${inp} pl-11`} placeholder="0" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button type="submit" disabled={inscLoading} className="group relative flex items-center gap-3 bg-purple-600 text-white px-10 py-4 rounded-2xl hover:bg-purple-700 transition-all duration-300 font-bold shadow-lg shadow-purple-200 disabled:opacity-50">
                  {inscLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <UserPlus className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  )}
                  {inscLoading ? 'Inscription en cours...' : 'Inscrire le Candidat'}
                </button>
              </div>
            </form>

            {/* ===== GESTION DES DOCUMENTS (DÉPLACÉ ICI) ===== */}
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
                      <div key={docType.id} className={`relative border-2 border-dashed rounded-2xl p-6 transition-all duration-300 text-center ${existingDoc ? 'border-green-200 bg-green-50/30' : 'border-gray-200 hover:border-purple-400 bg-white'}`}>
                        {docUploading ? (
                          <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] flex items-center justify-center z-10 rounded-2xl">
                            <RefreshCw className="w-6 h-6 text-purple-600 animate-spin" />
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
                                 className="p-1.5 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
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
                            <label className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${!selectedEleveIdForDocs ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-purple-100 text-purple-600 hover:bg-purple-200'}`}>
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

        {/* ===== LISTE DES ÉLÈVES ===== */}
        {activeTab === 'eleves' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Liste des Élèves Inscrits</h2>
              <div className="flex bg-gray-100 p-1 rounded-lg">
                <button
                  onClick={() => setShowArchivedEleves(false)}
                  className={`px-4 py-1 rounded-md text-sm font-medium transition ${!showArchivedEleves ? 'bg-white shadow text-purple-600' : 'text-gray-600 hover:text-gray-900'}`}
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
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                />
                <Users className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
              </div>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher par CIN..."
                  value={filterCin}
                  onChange={(e) => setFilterCin(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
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
                        {new Date(el.dateInscription).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          el.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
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
                            <button onClick={() => handleArchiveEleve(el.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Archiver">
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
                    onView={(e) => { setReleveEleveId(String(e.id)); setActiveTab('releve-compte'); }}
                    onEdit={openEditEleve}
                    onArchive={(e) => handleArchiveEleve(e.id)}
                    onReactivate={handleReactivateEleve}
                  />
                ))}
            </div>
          </div>
        )}

        {/* ===== CONTRATS ===== */}
        {activeTab === 'contrats' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Gestion des Contrats</h2>
              <button onClick={() => setShowAddContrat(true)} className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition">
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
                        <p>Conduite: {c.tarifSeanceConduite} TND/séance</p>
                        <p>Code: {c.tarifSeanceCode} TND/séance</p>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-600">
                        <p>{c.nbSeancesConduite} conduite ({c.totalConduite} TND)</p>
                        <p>{c.nbSeancesCode} code ({c.totalCode} TND)</p>
                        {c.totalExamens > 0 && <p>Examens: {c.totalExamens} TND</p>}
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-900">{c.montantTotal} TND</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${c.termine ? 'bg-gray-100 text-gray-600' : 'bg-green-100 text-green-700'}`}>
                          {c.termine ? 'Terminé' : 'En cours'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          {!c.termine && (
                            <>
                              <button onClick={() => openEditContrat(c)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Modifier">
                                <Edit className="w-4 h-4" />
                              </button>
                              <button onClick={() => handleTerminate(c.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Terminer">
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody></table>
            </div>

            <div className="md:hidden grid grid-cols-1 gap-4">
              {contrats.map(c => (
                <MobileContratCard 
                  key={c.id}
                  contrat={c}
                  onEdit={openEditContrat}
                  onTerminate={handleTerminate}
                />
              ))}
            </div>
          </div>
        )}

        {/* ===== PAIEMENTS ===== */}
        {activeTab === 'paiements' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Enregistrer un Paiement</h2>
            <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
              <form onSubmit={handlePaiement} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Élève *</label>
                    <select required value={paiForm.eleveId} onChange={e => setPaiForm(p => ({ ...p, eleveId: e.target.value, contratId: '' }))} className={inp}>
                      <option value="">Sélectionner...</option>
                      {eleves.map(el => <option key={el.id} value={el.id}>{el.prenom} {el.nom} (CIN: {el.cin})</option>)}
                    </select></div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contrat *</label>
                    <select 
                      required 
                      disabled={!paiForm.eleveId}
                      value={paiForm.contratId} 
                      onChange={e => setPaiForm(p => ({ ...p, contratId: e.target.value }))} 
                      className={`${inp} ${!paiForm.eleveId ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    >
                      <option value="">
                        {!paiForm.eleveId ? 'Choisir un élève d\'abord...' : 
                         eleveContrats.length === 0 ? 'Aucun contrat actif trouvé' : 'Sélectionner un contrat...'}
                      </option>
                      {eleveContrats.map(c => {
                        const balance = c.solde || 0;
                        return (
                          <option key={c.id} value={c.id}>
                            {c.numeroContrat} — {c.permisLibelle} ({
                              balance < 0 ? `Dette: ${Math.abs(balance).toLocaleString()} TND` : 
                              balance > 0 ? `Avance: ${balance.toLocaleString()} TND` : 
                              'Réglé'
                            })
                          </option>
                        );
                      })}
                    </select>
                    {paiForm.eleveId && eleveContrats.length === 0 && (
                      <p className="mt-1 text-xs text-red-500 font-medium">Cet élève n'a aucun contrat actif.</p>
                    )}
                  </div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Montant (TND) *</label>
                    <input type="number" step="0.001" required value={paiForm.montant} onChange={e => setPaiForm(p => ({ ...p, montant: e.target.value }))} className={inp} placeholder="500" /></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Mode de Paiement</label>
                    <select value={paiForm.modePaiement} onChange={e => setPaiForm(p => ({ ...p, modePaiement: e.target.value }))} className={inp}>
                      <option value="ESPECES">Espèces</option><option value="CARTE">Carte</option>
                      <option value="VIREMENT">Virement</option><option value="CHEQUE">Chèque</option>
                    </select></div>
                </div>
                <button type="submit" disabled={paiLoading} className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition font-medium disabled:opacity-50">
                  {paiLoading ? 'Enregistrement...' : 'Enregistrer Paiement'}
                </button>
              </form>
            </div>

            <h3 className="text-xl font-bold text-gray-900 mb-4">Historique des Paiements</h3>
            <div className="hidden md:block bg-white rounded-xl shadow-lg overflow-hidden">
              <table className="w-full"><thead className="bg-gray-50"><tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">N° Reçu</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Élève</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Date</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Montant</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Mode</th>
              </tr></thead><tbody className="divide-y divide-gray-200">
                  {paiements.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">{p.numeroRecu}</td>
                      <td className="px-6 py-4"><p className="text-sm text-gray-900">{p.eleveNom}</p><p className="text-xs text-gray-500">{p.contratNumero}</p></td>
                      <td className="px-6 py-4 text-sm text-gray-900">{p.datePaiement}</td>
                      <td className="px-6 py-4 font-medium text-green-600">{p.montant?.toLocaleString()} TND</td>
                      <td className="px-6 py-4 text-sm text-gray-900 capitalize">{p.modePaiement}</td>
                    </tr>
                  ))}
                </tbody></table>
            </div>

            <div className="md:hidden grid grid-cols-1 gap-4">
              {paiements.map(p => (
                <MobilePaiementCard key={p.id} paiement={p} />
              ))}
            </div>
          </div>
        )}


      {/* === Add Contrat Modal === */}
      <Modal isOpen={showAddContrat} onClose={() => setShowAddContrat(false)} title="Nouveau Contrat">
        <form onSubmit={handleCreateContrat} className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Élève *</label>
            <select required value={contratForm.eleveId} onChange={e => setContratForm(p => ({ ...p, eleveId: e.target.value }))} className={inp}>
              <option value="">Sélectionner...</option>
              {eleves.map(el => <option key={el.id} value={el.id}>{el.prenom} {el.nom} (CIN: {el.cin})</option>)}
            </select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Type de Permis *</label>
            <select required value={contratForm.permisId} onChange={e => setContratForm(p => ({ ...p, permisId: e.target.value, moniteurId: '' }))} className={inp}>
              <option value="">Sélectionner...</option>
              {permisList.map(p => <option key={p.id} value={p.id}>{p.libelle}</option>)}
            </select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Moniteur (Conduite) *</label>
            <select required value={contratForm.moniteurId} onChange={e => setContratForm(p => ({ ...p, moniteurId: e.target.value }))} className={inp} disabled={!contratForm.permisId}>
              <option value="">{!contratForm.permisId ? "Sélectionnez d'abord un permis" : "Sélectionner..."}</option>
              {(() => {
                const selectedP = permisList.find(p => String(p.id) === String(contratForm.permisId));
                if (!selectedP) return [];
                return moniteurs.filter(m => m.actif !== false && m.specialites?.includes(selectedP.libelle));
              })().map(m => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
            </select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Formateur Code</label>
            <select value={contratForm.formateurCodeId} onChange={e => setContratForm(p => ({ ...p, formateurCodeId: e.target.value }))} className={inp}>
              <option value="">(Optionnel)</option>
              {formateurs.filter(f => f.actif !== false).map(f => <option key={f.id} value={f.id}>{f.prenom} {f.nom}</option>)}
            </select></div>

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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-yellow-800 mb-1">Date d'obtention *</label>
                    <input type="date" value={contratForm.dateObtentionPermisB} onChange={e => setContratForm(p => ({ ...p, dateObtentionPermisB: e.target.value }))} required
                      className="w-full px-4 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-600 focus:border-transparent bg-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-yellow-800 mb-1">Numéro du Permis B</label>
                    <input type="text" value={contratForm.numeroPermisB} onChange={e => setContratForm(p => ({ ...p, numeroPermisB: e.target.value }))}
                      className="w-full px-4 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-600 focus:border-transparent bg-white" />
                  </div>
                </div>
                <p className="text-sm text-yellow-700 mt-3 font-medium">Le candidat doit détenir le permis B depuis au moins 2 ans.</p>
              </div>
            );
          })()}
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Tarif Conduite (TND/séance) *</label>
              <input type="number" step="0.001" required value={contratForm.tarifConduite} onChange={e => setContratForm(p => ({ ...p, tarifConduite: e.target.value }))} className={inp} /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Tarif Code (TND/séance) *</label>
              <input type="number" step="0.001" required value={contratForm.tarifCode} onChange={e => setContratForm(p => ({ ...p, tarifCode: e.target.value }))} className={inp} /></div>
          </div>
          <div className="flex gap-3 pt-4">
            <button type="submit" disabled={contratLoading} className="flex-1 bg-purple-600 text-white py-2.5 rounded-lg hover:bg-purple-700 transition font-medium disabled:opacity-50">
              {contratLoading ? 'Création...' : 'Créer Contrat'}</button>
            <button type="button" onClick={() => setShowAddContrat(false)} className="px-6 bg-gray-200 text-gray-700 py-2.5 rounded-lg hover:bg-gray-300 transition font-medium">Annuler</button>
          </div>
        </form>
      </Modal>

      {/* === Edit Contrat Modal === */}
      <Modal isOpen={showEditContrat} onClose={() => setShowEditContrat(false)} title={`Modifier ${editingContrat?.numeroContrat || ''}`}>
        <form onSubmit={handleEditContrat} className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">Élève: <strong>{editingContrat?.eleveNom}</strong></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Type de Permis *</label>
            <select required value={editContratForm.permisId} onChange={e => setEditContratForm(p => ({ ...p, permisId: e.target.value, moniteurId: '' }))} className={inp}>
              <option value="">Sélectionner...</option>
              {permisList.map(p => <option key={p.id} value={p.id}>{p.libelle}</option>)}
            </select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Moniteur (Conduite) *</label>
            <select required value={editContratForm.moniteurId} onChange={e => setEditContratForm(p => ({ ...p, moniteurId: e.target.value }))} className={inp} disabled={!editContratForm.permisId}>
              <option value="">{!editContratForm.permisId ? "Sélectionnez d'abord un permis" : "Sélectionner..."}</option>
              {(() => {
                const selectedP = permisList.find(p => String(p.id) === String(editContratForm.permisId));
                if (!selectedP) return [];
                return moniteurs.filter(m => m.actif !== false && m.specialites?.includes(selectedP.libelle));
              })().map(m => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
            </select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Formateur Code</label>
            <select value={editContratForm.formateurCodeId} onChange={e => setEditContratForm(p => ({ ...p, formateurCodeId: e.target.value }))} className={inp}>
              <option value="">(Optionnel)</option>
              {formateurs.filter(f => f.actif !== false).map(f => <option key={f.id} value={f.id}>{f.prenom} {f.nom}</option>)}
            </select></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Tarif Conduite (TND/séance) *</label>
              <input type="number" step="0.001" required value={editContratForm.tarifConduite} onChange={e => setEditContratForm(p => ({ ...p, tarifConduite: e.target.value }))} className={inp} /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Tarif Code (TND/séance) *</label>
              <input type="number" step="0.001" required value={editContratForm.tarifCode} onChange={e => setEditContratForm(p => ({ ...p, tarifCode: e.target.value }))} className={inp} /></div>
          </div>
          <div className="flex gap-3 pt-4">
            <button type="submit" disabled={contratLoading} className="flex-1 bg-purple-600 text-white py-2.5 rounded-lg hover:bg-purple-700 transition font-medium disabled:opacity-50">
              {contratLoading ? 'Enregistrement...' : 'Enregistrer'}</button>
            <button type="button" onClick={() => setShowEditContrat(false)} className="px-6 bg-gray-200 text-gray-700 py-2.5 rounded-lg hover:bg-gray-300 transition font-medium">Annuler</button>
          </div>
        </form>
      </Modal>
      {/* MODAL MODIFIER ÉLÈVE */}
        {/* Relevé de Compte Élève */}
        {activeTab === 'releve-compte' && (
          <div className="animate-in fade-in duration-500">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-2 print:hidden">Relevé de Compte Élève</h2>
            <div className="h-1.5 w-12 bg-purple-600 rounded-full mb-8 print:hidden"></div>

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
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition-all font-medium"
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
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition-all font-medium disabled:opacity-50"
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
                            {(!sortedSessions || sortedSessions.length === 0) && (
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
                            <td colSpan={5} className="px-8 py-12 text-center text-gray-400 italic">Aucun règlement enregistré pour ce contrat.</td>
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
                        {sortedSessions.length === 0 && (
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

      <Modal isOpen={showEditEleve} onClose={() => setShowEditEleve(false)} title="Modifier les Informations de l'Élève">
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
            <button type="submit" disabled={eleveLoading} className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition">
              {eleveLoading ? 'Enregistrement...' : 'Enregistrer les Modifications'}
            </button>
          </div>
        </form>
      </Modal>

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
  </div>
  );
}
