import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Header } from '../shared/Header';
import { WeeklySchedule } from '../shared/WeeklySchedule';
import { Modal } from '../shared/Modal';
import { Calendar, Clock, FileText, Send, CheckCircle, XCircle, Loader2, Plus, Car, MapPin, ChevronRight, ChevronDown, Trash2, Upload, Download, RefreshCw, AlertCircle, Eye, Printer, FileStack, TrendingDown, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { contratService, ContratDTO } from '../../services/contratService';
import { demandeSeanceService, DemandeSeanceDTO } from '../../services/demandeSeanceService';
import { planningService, PlanningEvent } from '../../services/planningService';
import { seanceCodeService, SeanceCodeResponse } from '../../services/seanceCodeService';
import { documentService, DocumentResponse } from '../../services/documentService';
import { eleveService, EleveDTO } from '../../services/eleveService';
import { paiementService, PaiementDTO } from '../../services/paiementService';
import { depenseService, DepenseDTO } from '../../services/depenseService';
import { MobileWeeklySchedule } from '../mobile/MobileWeeklySchedule';
import { MobileTab } from '../mobile/MobileNavigation';

type TabType = 'mon-planning' | 'demander-seance' | 'seances-code' | 'mes-documents' | 'mon-releve';

export function EleveDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('mon-planning');
  const [loading, setLoading] = useState(true);
  const [eleve, setEleve] = useState<EleveDTO | null>(null);
  const [contrat, setContrat] = useState<ContratDTO | null>(null);
  const [allContrats, setAllContrats] = useState<ContratDTO[]>([]);
  const [demandes, setDemandes] = useState<DemandeSeanceDTO[]>([]);
  const [seancesCode, setSeancesCode] = useState<SeanceCodeResponse[]>([]);
  const [mesInscriptionsCode, setMesInscriptionsCode] = useState<SeanceCodeResponse[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'planning' | 'liste'>('planning');
  const [documents, setDocuments] = useState<DocumentResponse[]>([]);
  const [docUploading, setDocUploading] = useState<string | null>(null);
  const [paiements, setPaiements] = useState<PaiementDTO[]>([]);
  const [remboursements, setRemboursements] = useState<DepenseDTO[]>([]);
  const [loadingReleve, setLoadingReleve] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Request modal
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestDate, setRequestDate] = useState('');
  const [requestTime, setRequestTime] = useState('');
  const [requestComment, setRequestComment] = useState('');
  const [requestLieu, setRequestLieu] = useState('');
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestError, setRequestError] = useState('');

  // Code session modal
  const [selectedCodeSeance, setSelectedCodeSeance] = useState<PlanningEvent | null>(null);
  const [showCodeModal, setShowCodeModal] = useState(false);

  useEffect(() => { loadData(); }, []);

  useEffect(() => {
    if (contrat) {
      loadContractDetails(contrat.id);
    }
  }, [contrat?.id, refreshTrigger]);

  const loadContractDetails = async (contratId: number) => {
    setLoadingReleve(true);
    try {
      const [paiementsData, remboursementsData] = await Promise.all([
        paiementService.getByContrat(contratId),
        depenseService.getByContrat(contratId)
      ]);
      setPaiements(paiementsData);
      setRemboursements(remboursementsData.filter(d => d.type === 'REMBOURSEMENT'));
    } catch (e) {
      console.error('Erreur chargement détails contrat:', e);
    } finally {
      setLoadingReleve(false);
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      if (!user) return;
      const [eleveData, contratsData, demandesData, seancesCodeData, mesInscriptionsData, docsData] = await Promise.all([
        eleveService.getProfile(),
        contratService.getByEleve(user.userId),
        demandeSeanceService.getMesDemandes(),
        seanceCodeService.getSeancesDisponibles(),
        seanceCodeService.getMesInscriptions(),
        documentService.getByEleve(user.userId)
      ]);
      setEleve(eleveData);
      setDocuments(docsData);
      const activeContrats = contratsData.filter((c: ContratDTO) => c.statut === 'ACTIF' || c.statut === 'INSCRIT' || c.statut === 'EN_FORMATION');
      setAllContrats(activeContrats);

      // Keep current if already set and still in active list, else pick first
      const current = contrat ? activeContrats.find((c: ContratDTO) => c.id === contrat.id) : null;
      setContrat(current || activeContrats[0] || null);

      setDemandes(demandesData);
      setSeancesCode(seancesCodeData);
      setMesInscriptionsCode(mesInscriptionsData);
      setRefreshTrigger(prev => prev + 1);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const fetchMyPlanning = async (weekStart: string) => {
    return planningService.getMonPlanning(weekStart, contrat?.id);
  };

  const fetchCoachPlanning = async (weekStart: string) => {
    if (!contrat?.moniteurId) return [];
    return planningService.getMoniteurPlanning(contrat.moniteurId, weekStart);
  };

  const fetchTrainerCodePlanning = async (weekStart: string) => {
    if (!contrat?.formateurCodeId) return [];
    return planningService.getFormateurPlanningById(contrat.formateurCodeId, weekStart);
  };

  const handleSlotClick = (date: string, time: string) => {
    setRequestDate(date);
    setRequestTime(time);
    setRequestError('');
    setShowRequestModal(true);
  };

  const handleRequestSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setRequestError(''); setRequestLoading(true);
    try {
      await demandeSeanceService.create({
        dateSeanceDemandee: `${requestDate}T${requestTime}:00`,
        commentaire: requestComment || undefined,
        lieuRendezVous: requestLieu || undefined
      });
      toast.success('Demande envoyée ! Votre moniteur sera notifié.');
      setRequestDate(''); setRequestTime(''); setRequestComment(''); setRequestLieu('');
      setShowRequestModal(false);
      loadData();
    } catch (err: any) {
      setRequestError(err.response?.data?.message || 'Erreur lors de la demande');
    } finally { setRequestLoading(false); }
  };

  const pendingCount = demandes.filter(d => d.statut === 'EN_ATTENTE').length;
  const modifiedCount = demandes.filter(d => d.statut === 'MODIFIEE').length;

  const statusBadge = (s: string) => {
    switch (s) {
      case 'EN_ATTENTE': return 'bg-yellow-100 text-yellow-700';
      case 'APPROUVEE': case 'VALIDEE': return 'bg-green-100 text-green-700';
      case 'MODIFIEE': return 'bg-blue-100 text-blue-700';
      case 'ACCEPTEE_PAR_ELEVE': return 'bg-emerald-100 text-emerald-700';
      case 'REFUSEE': return 'bg-red-100 text-red-700';
      case 'ANNULEE_PAR_ELEVE': return 'bg-gray-100 text-gray-500';
      default: return 'bg-gray-100 text-gray-700';
    }
  };
  const statusLabel = (s: string) => {
    switch (s) {
      case 'EN_ATTENTE': return 'En attente';
      case 'APPROUVEE': case 'VALIDEE': return 'Approuvée';
      case 'MODIFIEE': return 'Modifiée par moniteur';
      case 'ACCEPTEE_PAR_ELEVE': return 'Acceptée';
      case 'REFUSEE': return 'Refusée';
      case 'ANNULEE_PAR_ELEVE': return 'Annulée';
      default: return s;
    }
  };
  const statusIcon = (s: string) => {
    switch (s) {
      case 'APPROUVEE': case 'VALIDEE': case 'ACCEPTEE_PAR_ELEVE': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'MODIFIEE': return <Clock className="w-5 h-5 text-blue-600" />;
      case 'REFUSEE': case 'ANNULEE_PAR_ELEVE': return <XCircle className="w-5 h-5 text-red-600" />;
      default: return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  const handleAccepterProposition = async (id: number) => {
    try {
      await demandeSeanceService.accepterProposition(id);
      toast.success('Proposition acceptée ! La séance est planifiée.');
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de l\'acceptation');
    }
  };

  const handleRefuserProposition = async (id: number) => {
    try {
      await demandeSeanceService.refuserProposition(id);
      toast.info('Proposition refusée. Vous pouvez refaire une demande.');
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors du refus');
    }
  };

  const handleAnnulerDemande = async (id: number) => {
    if (!confirm('Voulez-vous vraiment annuler cette demande ?')) return;
    try {
      await demandeSeanceService.annulerParEleve(id);
      toast.success('Demande annulée.');
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de l\'annulation');
    }
  };

  const handleEventClick = (event: PlanningEvent) => {
    if (activeTab === 'seances-code' && event.type === 'cours_code') {
      setSelectedCodeSeance(event);
      setShowCodeModal(true);
    }
  };

  const tabs: MobileTab[] = [
    { id: 'mon-planning', label: 'Mon Planning', icon: Calendar },
    { id: 'demander-seance', label: 'Conduite', icon: Send },
    { id: 'seances-code', label: 'Code', icon: FileText },
    { id: 'mes-documents', label: 'Documents', icon: FileStack },
    { id: 'mon-releve', label: 'Mon Relevé', icon: Printer },
  ];

  const handleInscrireCode = async (seanceId: number) => {
    try {
      await seanceCodeService.inscrire(seanceId);
      toast.success('Inscription réussie !');
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de l\'inscription');
    }
  };

  const handleDesinscrireCode = async (seanceId: number) => {
    if (!confirm('Voulez-vous vraiment vous désinscrire de cette séance ?')) return;
    try {
      await seanceCodeService.desinscrire(seanceId);
      toast.success('Désinscription réussie.');
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la désinscription');
    }
  };

  const fetchDocs = async () => {
    if (user) {
      try {
        const data = await documentService.getByEleve(user.userId);
        setDocuments(data);
      } catch (e) { console.error(e); }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setDocUploading(type);
    try {
      await documentService.upload(user.userId, file, type);
      toast.success(`${type} mis à jour !`);
      fetchDocs();
    } catch (error) {
      toast.error("Erreur lors de l'upload");
    } finally {
      setDocUploading(null);
    }
  };

  const handleDownload = async (id: number, filename: string) => {
    try {
      await documentService.download(id, filename);
    } catch (e) {
      toast.error("Erreur lors du téléchargement");
    }
  };

  const documentTypes = [
    { id: 'CIN', label: 'Carte d\'identité' },
    { id: 'PHOTO', label: 'Photo d\'identité' },
    { id: 'CERTIFICAT_MEDICAL', label: 'Certificat Médical' },
    { id: 'PERMIS_B', label: 'Permis B (si déjà obtenu)' }
  ];

  const validatedDocsCount = documents.filter(d => d.statut === 'VALIDATED').length;
  const totalRequired = documentTypes.length;
  const progressPercent = (validatedDocsCount / totalRequired) * 100;

  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Espace Élève" role="Élève" />
      <div className="flex items-center justify-center h-96"><Loader2 className="w-8 h-8 animate-spin text-cyan-600" /></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Espace Élève"
        role="Élève"
        tabs={tabs}
        activeTab={activeTab}
        onTabSelect={(id) => setActiveTab(id as TabType)}
      />

      <div className="bg-white border-b hidden md:block">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between">
            <div className="flex gap-1">
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => { setActiveTab(tab.id as TabType); }}
                    className={`flex items-center gap-2 px-6 py-4 font-medium transition ${activeTab === tab.id ? 'text-cyan-600 border-b-2 border-cyan-600' : 'text-gray-600 hover:text-gray-900'}`}
                  >
                    <Icon className="w-5 h-5" />{tab.label}
                  </button>
                );
              })}
            </div>

            {allContrats.length > 0 && (
              <div className="flex items-center gap-4 py-3 print:hidden">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Contrat Actif</span>
                  <p className="text-xs font-black text-gray-900">{contrat?.permisLibelle}</p>
                </div>
                <div className="relative group">
                  <div className="absolute inset-0 bg-cyan-600 blur opacity-10 group-hover:opacity-20 transition-opacity rounded-xl"></div>
                  <select
                    value={contrat?.id || ''}
                    onChange={(e) => {
                      const selected = allContrats.find(c => c.id === Number(e.target.value));
                      if (selected) {
                        setContrat(selected);
                        setRefreshTrigger(prev => prev + 1);
                      }
                    }}
                    className="relative appearance-none bg-white border-2 border-cyan-100 text-cyan-700 py-2.5 pl-4 pr-10 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all cursor-pointer shadow-sm hover:shadow-md"
                  >
                    {allContrats.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.numeroContrat} — {c.permisLibelle}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-5 h-5 text-cyan-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-8">


        {/* ===== MON PLANNING ===== */}
        {activeTab === 'mon-planning' && (
          <div>
            {contrat && (
              <div className="bg-white rounded-xl shadow-lg p-5 mb-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-cyan-100 rounded-full flex items-center justify-center">
                    <Car className="w-6 h-6 text-cyan-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{contrat.numeroContrat} — {contrat.permisLibelle}</h3>
                    <p className="text-sm text-gray-600">Moniteur: <strong>{contrat.moniteurNom}</strong> — {contrat.nbSeancesConduite} séance(s) effectuée(s)</p>
                  </div>
                </div>
              </div>
            )}

            <h2 className="text-xl font-bold text-gray-900 mb-4">Mes Séances de Conduite</h2>
            <div className="hidden md:block">
              <WeeklySchedule fetchEvents={fetchMyPlanning} refreshTrigger={refreshTrigger} />
            </div>
            <div className="md:hidden">
              <MobileWeeklySchedule fetchEvents={fetchMyPlanning} refreshTrigger={refreshTrigger} />
            </div>
          </div>
        )}

        {/* ===== SÉANCE DE CONDUITE (DEMANDE) ===== */}
        {activeTab === 'demander-seance' && (
          <div>
            {!contrat ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-yellow-800">
                Vous n'avez pas de contrat actif. Contactez la secrétaire pour vous inscrire.
              </div>
            ) : (
              <>
                <div className="bg-white rounded-xl shadow-md p-4 mb-4 border border-cyan-100 bg-gradient-to-r from-white to-cyan-50/30 sticky top-[72px] z-30">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-col md:flex-row md:items-center gap-4 flex-1">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center shadow-sm">
                          <Send className="w-4 h-4 text-white" />
                        </div>
                        <h2 className="text-base font-bold text-gray-900 leading-tight">Demander une séance</h2>
                      </div>

                      <div className="flex bg-gray-100/80 p-1 rounded-lg w-full sm:w-fit overflow-x-auto scrollbar-hide">
                        <button
                          onClick={() => setActiveSubTab('planning')}
                          className={`flex-1 sm:flex-none px-3 py-1.5 rounded-md text-[11px] font-bold transition whitespace-nowrap ${activeSubTab === 'planning' ? 'bg-white text-cyan-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                          Planning & Demande
                        </button>
                        <button
                          onClick={() => setActiveSubTab('liste')}
                          className={`flex-1 sm:flex-none px-3 py-1.5 rounded-md text-[11px] font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap ${activeSubTab === 'liste' ? 'bg-white text-cyan-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                          Mes Demandes
                          {demandes.length > 0 && (
                            <span className="bg-cyan-100 text-cyan-600 px-1.5 py-0.5 rounded-full text-[10px]">{demandes.length}</span>
                          )}
                        </button>
                      </div>
                    </div>

                    {activeSubTab === 'planning' && (
                      <button
                        onClick={() => { setRequestDate(''); setRequestTime(''); setRequestError(''); setShowRequestModal(true); }}
                        className="flex items-center justify-center gap-2 bg-cyan-600 text-white px-6 py-3 rounded-xl hover:bg-cyan-700 transition-all font-bold text-sm shadow-lg shadow-cyan-200/50 active:scale-95"
                      >
                        <Plus className="w-5 h-5" />
                        <span>Nouveau créneau</span>
                      </button>
                    )}
                  </div>
                </div>

                {activeSubTab === 'planning' ? (
                  <>
                    <div className="mb-2 px-1">
                      <p className="text-xs text-gray-500 italic">Cliquez sur un créneau libre dans le planning de votre moniteur pour proposer une séance.</p>
                    </div>

                    <div className="hidden md:block">
                      <WeeklySchedule
                        fetchEvents={fetchCoachPlanning}
                        onSlotClick={handleSlotClick}
                        refreshTrigger={refreshTrigger}
                        title={`Planning de ${contrat.moniteurNom}`}
                      />
                    </div>
                    <div className="md:hidden">
                      <MobileWeeklySchedule
                        fetchEvents={fetchCoachPlanning}
                        onSlotClick={handleSlotClick}
                        refreshTrigger={refreshTrigger}
                        title={`Planning de ${contrat.moniteurNom}`}
                      />
                    </div>
                  </>
                ) : (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    {/* Propositions du moniteur en attente de réponse */}
                    {modifiedCount > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-[11px] font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5 ml-1">
                          <Clock className="w-3.5 h-3.5" />
                          Propositions du moniteur ({modifiedCount})
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {demandes.filter(d => d.statut === 'MODIFIEE').map(d => (
                            <div key={d.id} className="bg-white border-l-4 border-blue-500 rounded-xl p-3 shadow-sm flex flex-col justify-between">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <div className="text-[10px] font-bold text-blue-500 uppercase">Proposition reçue</div>
                                  <div className="text-sm font-bold text-gray-900 mt-0.5">
                                    {new Date(d.dateSeanceDemandee).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                                    {' à '}{new Date(d.dateSeanceDemandee).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                  </div>
                                  {d.lieuRendezVous && (
                                    <div className="text-[10px] text-gray-500 flex items-center gap-1 mt-1 font-medium">
                                      <MapPin className="w-3 h-3" /> {d.lieuRendezVous}
                                    </div>
                                  )}
                                </div>
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${statusBadge(d.statut)}`}>
                                  {statusLabel(d.statut)}
                                </span>
                              </div>

                              {d.commentaire && (
                                <div className="text-[11px] text-gray-600 bg-gray-50 p-2 rounded-lg mb-3 italic">
                                  "{d.commentaire}"
                                </div>
                              )}

                              <div className="flex gap-2 border-t border-gray-100 pt-2 mt-auto">
                                <button
                                  onClick={() => handleAccepterProposition(d.id)}
                                  className="flex-1 flex items-center justify-center gap-1.5 text-green-600 hover:text-green-700 hover:bg-green-50 py-1 rounded-lg transition font-bold text-[11px]"
                                >
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  Accepter
                                </button>
                                <button
                                  onClick={() => handleRefuserProposition(d.id)}
                                  className="flex-1 flex items-center justify-center gap-1.5 text-red-500 hover:text-red-600 hover:bg-red-50 py-1 rounded-lg transition font-bold text-[11px]"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  Refuser
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Mes demandes en attente */}
                    <div className="space-y-2">
                      <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 ml-1">
                        <Send className="w-3.5 h-3.5" />
                        Mes demandes en attente
                      </h4>
                      <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-50 overflow-hidden">
                        {demandes.filter(d => d.statut === 'EN_ATTENTE').map(d => (
                          <div key={d.id} className="p-3 hover:bg-gray-50/50 transition flex items-center justify-between group">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-yellow-50 text-yellow-600 flex items-center justify-center">
                                <Clock className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="text-xs font-bold text-gray-800">
                                  {new Date(d.dateSeanceDemandee).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                                  {' à '}{new Date(d.dateSeanceDemandee).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                                <div className="flex items-center gap-2 mt-0.5">
                                  {d.lieuRendezVous && (
                                    <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                                      <MapPin className="w-2.5 h-2.5" /> {d.lieuRendezVous}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-yellow-50 text-yellow-600 border border-yellow-100">
                                En attente
                              </span>
                              <button
                                onClick={() => handleAnnulerDemande(d.id)}
                                className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                                title="Annuler"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                        {demandes.filter(d => d.statut === 'EN_ATTENTE').length === 0 && (
                          <div className="p-6 text-center text-gray-400 text-xs italic">
                            Aucune demande en attente
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
        {/* ===== SÉANCES DE CODE ===== */}
        {activeTab === 'seances-code' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <FileText className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">📚 Inscriptions Code</h2>
                    <p className="text-sm text-gray-600">Formateur: <strong>{contrat?.formateurCodeNom || 'Non assigné'}</strong></p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium">
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-400"></span> Disponible</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-600"></span> Inscrit</span>
                </div>
              </div>

              {!contrat?.formateurCodeId ? (
                <div className="p-4 bg-yellow-50 border border-yellow-100 rounded-lg text-yellow-800 text-sm">
                  Vous n'avez pas de formateur de code assigné.
                </div>
              ) : (
                <>
                  <div className="hidden md:block">
                    <WeeklySchedule
                      fetchEvents={fetchTrainerCodePlanning}
                      onEventClick={handleEventClick}
                      title="Planning Séances de Code"
                    />
                  </div>
                  <div className="md:hidden">
                    <MobileWeeklySchedule
                      fetchEvents={fetchTrainerCodePlanning}
                      onEventClick={handleEventClick}
                      title="Planning Séances de Code"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ===== MES DOCUMENTS ===== */}
        {/* ===== MON RELEVÉ DE COMPTE ===== */}
        {activeTab === 'mon-releve' && contrat && (
          <div className="animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 print:hidden">
              <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-2">Mon Relevé de Compte</h2>
                <div className="h-1.5 w-12 bg-cyan-600 rounded-full"></div>
              </div>
              <button 
                onClick={() => window.print()} 
                className="flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition font-bold shadow-lg shadow-gray-200 active:scale-95"
              >
                <Printer className="w-5 h-5" />
                Imprimer mon Relevé (PDF)
              </button>
            </div>

            {/* Vue Impression Simplifiée (RELEVÉ FORMEL) */}
            <div className="hidden print:block mb-8 text-black bg-white p-8 border-2 border-gray-100 rounded-xl">
              <div className="flex justify-between items-start border-b-2 border-black pb-6 mb-8">
                <div>
                  <h1 className="text-3xl font-black uppercase tracking-tighter mb-2">Auto-École Intelligente</h1>
                  <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Relevé de Compte & Historique de Formation</p>
                </div>
                <div className="text-right text-sm">
                  <p className="font-bold">Date d'édition : {new Date().toLocaleDateString('fr-FR')}</p>
                  <p className="text-gray-500">Document généré par l'élève</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-12 mb-10">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Informations Candidat</p>
                  <p className="text-lg font-black text-gray-900">{eleve?.prenom} {eleve?.nom}</p>
                  <p className="text-sm font-medium text-gray-600">CIN: {eleve?.cin || '-'}</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Référence Dossier</p>
                  <p className="text-lg font-black text-gray-900">Contrat {contrat.numeroContrat}</p>
                  <p className="text-sm font-medium text-gray-600">Permis: {contrat.permisLibelle}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-10">
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                  <h4 className="font-black text-xs uppercase tracking-widest text-gray-400 mb-4">Résumé de Formation</h4>
                  <ul className="space-y-3 text-sm">
                    <li className="flex justify-between">
                      <span className="font-medium text-gray-600">Séances de conduite :</span>
                      <span className="font-black text-gray-900">{contrat.nbSeancesConduite} {contrat.nbSeancesConduiteAbsent ? <span className="text-red-500 text-[10px]">({contrat.nbSeancesConduiteAbsent} abs.)</span> : ''}</span>
                    </li>
                    <li className="flex justify-between">
                      <span className="font-medium text-gray-600">Séances de code :</span>
                      <span className="font-black text-gray-900">{contrat.nbSeancesCode} {contrat.nbSeancesCodeAbsent ? <span className="text-red-500 text-[10px]">({contrat.nbSeancesCodeAbsent} abs.)</span> : ''}</span>
                    </li>
                  </ul>
                </div>
                <div className="bg-gray-900 text-white p-6 rounded-2xl shadow-xl">
                  <h4 className="font-black text-xs uppercase tracking-widest opacity-50 mb-4">Situation Financière</h4>
                  <ul className="space-y-3 text-sm">
                    <li className="flex justify-between opacity-80">
                      <span>Total Consommé :</span>
                      <span>{contrat.montantTotal?.toLocaleString()} TND</span>
                    </li>
                    <li className="flex justify-between border-t border-white/10 pt-3">
                      <span className="font-bold">Solde Actuel :</span>
                      <span className={`font-black text-lg ${contrat.solde >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {contrat.solde >= 0 ? '+' : ''}{contrat.solde?.toLocaleString()} TND
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <h4 className="font-black text-xs uppercase tracking-widest text-gray-400 mb-4 border-b border-gray-100 pb-2">Historique des Règlements</h4>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[10px] font-black uppercase text-gray-400">
                        <th className="py-2">Date</th>
                        <th className="py-2">Libellé</th>
                        <th className="py-2 text-right">Montant</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {[
                        ...paiements.map(p => ({ date: p.datePaiement, label: `Paiement ${p.modePaiement} ${p.numeroRecu ? '(Recu N°'+p.numeroRecu+')' : ''}`, montant: p.montant, color: 'text-green-600' })),
                        ...remboursements.map(r => ({ date: r.dateDepense, label: `Remboursement ${r.modePaiement}`, montant: -r.montant, color: 'text-red-600' }))
                      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                       .map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-3 font-medium">{new Date(item.date).toLocaleDateString()}</td>
                          <td className="py-3 text-gray-600">{item.label}</td>
                          <td className={`py-3 text-right font-black ${item.color}`}>{item.montant.toLocaleString()} TND</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div>
                  <h4 className="font-black text-xs uppercase tracking-widest text-gray-400 mb-4 border-b border-gray-100 pb-2">Historique des Séances</h4>
                  <table className="w-full text-[11px]">
                    <thead>
                      <tr className="text-left font-black uppercase text-gray-400">
                        <th className="py-2">Date</th>
                        <th className="py-2">Type</th>
                        <th className="py-2">Présence</th>
                        <th className="py-2">Observations</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {contrat.historiqueSeances?.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((s, idx) => (
                        <tr key={idx}>
                          <td className="py-2 font-bold">{new Date(s.date).toLocaleDateString()}</td>
                          <td className="py-2">{s.type}</td>
                          <td className={`py-2 font-black ${s.statutPresence === 'PRESENT' ? 'text-green-600' : 'text-red-600'}`}>{s.statutPresence}</td>
                          <td className="py-2 text-gray-500 italic">{s.statutSeance}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-gray-100 text-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Cachet et Signature de l'établissement</p>
                <div className="h-20"></div>
                <p className="text-[9px] text-gray-300">Ce document est un relevé de compte informatif destiné à l'usage exclusif de l'élève.</p>
              </div>
            </div>

            {loadingReleve ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-cyan-600" />
              </div>
            ) : (
              <div className="space-y-8">
                {/* Résumé Pédagogique & Financier */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Séances Conduite</p>
                    <div className="flex justify-between items-end">
                      <p className="text-3xl font-black text-gray-900">{contrat.nbSeancesConduite}</p>
                      <p className="text-sm font-medium text-red-500 mb-1">{contrat.nbSeancesConduiteAbsent || 0} abs.</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Séances Code</p>
                    <div className="flex justify-between items-end">
                      <p className="text-3xl font-black text-gray-900">{contrat.nbSeancesCode}</p>
                      <p className="text-sm font-medium text-red-500 mb-1">{contrat.nbSeancesCodeAbsent || 0} abs.</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Total Consommé</p>
                    <p className="text-3xl font-black text-gray-900">{contrat.montantTotal?.toLocaleString()} <span className="text-sm font-normal text-gray-500">TND</span></p>
                  </div>

                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Solde Actuel</p>
                    <p className={`text-3xl font-black ${contrat.solde >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {Math.abs(contrat.solde || 0).toLocaleString()} <span className="text-sm font-normal">TND</span>
                    </p>
                    <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase">
                      {contrat.solde >= 0 ? 'Avance disponible' : 'Reste à payer'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Historique des Règlements */}
                  <div className="lg:col-span-1 space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 text-green-700 rounded-lg">
                        <TrendingDown className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-gray-900 uppercase text-xs tracking-widest">Historique des Règlements</h3>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                      <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
                        {[
                          ...paiements.map(p => ({ ...p, dateSort: p.datePaiement, typeGlobal: 'PAIEMENT' })),
                          ...remboursements.map(r => ({ ...r, dateSort: r.dateDepense, typeGlobal: 'REMBOURSEMENT' }))
                        ].sort((a, b) => new Date(b.dateSort).getTime() - new Date(a.dateSort).getTime())
                         .map((item: any, idx) => (
                          <div key={idx} className="p-4 hover:bg-gray-50 transition-colors">
                            <div className="flex justify-between items-start mb-1">
                              <span className="text-xs font-bold text-gray-400">
                                {new Date(item.dateSort).toLocaleDateString()}
                              </span>
                              <span className={`text-sm font-black ${item.typeGlobal === 'REMBOURSEMENT' ? 'text-red-500' : 'text-green-600'}`}>
                                {item.typeGlobal === 'REMBOURSEMENT' ? '-' : '+'}{item.montant} TND
                              </span>
                            </div>
                            <p className="text-xs font-bold text-gray-800 uppercase tracking-tight">
                              {item.typeGlobal === 'REMBOURSEMENT' ? 'Remboursement' : `Paiement ${item.modePaiement}`}
                            </p>
                            {item.numeroRecu && (
                              <p className="text-[10px] text-gray-500 mt-1">Reçu N°{item.numeroRecu}</p>
                            )}
                          </div>
                        ))}
                        {paiements.length === 0 && remboursements.length === 0 && (
                          <div className="p-10 text-center text-gray-400 italic text-sm">
                            Aucun règlement enregistré
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Historique des Séances */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-gray-900 uppercase text-xs tracking-widest">Historique des Séances</h3>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-gray-50 text-gray-400 text-[10px] font-black uppercase tracking-widest border-b border-gray-100">
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Type</th>
                            <th className="px-6 py-4">Présence</th>
                            <th className="px-6 py-4">État</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {contrat.historiqueSeances?.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((seance, idx) => (
                            <tr key={idx} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4">
                                <span className="text-xs font-bold text-gray-900">{new Date(seance.date).toLocaleDateString()}</span>
                              </td>
                              <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded text-[9px] font-black uppercase ${seance.type === 'CONDUITE' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>
                                  {seance.type}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <span className={`text-[10px] font-bold ${seance.statutPresence === 'PRESENT' ? 'text-green-600' : seance.statutPresence === 'ABSENT' ? 'text-red-600' : 'text-gray-500'}`}>
                                  {seance.statutPresence}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-xs text-gray-500 truncate max-w-[150px]">
                                {seance.statutSeance}
                              </td>
                            </tr>
                          ))}
                          {(!contrat.historiqueSeances || contrat.historiqueSeances.length === 0) && (
                            <tr>
                              <td colSpan={4} className="p-10 text-center text-gray-400 italic text-sm">
                                Aucune séance enregistrée
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        {activeTab === 'mes-documents' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-100">
                    <FileText className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Mon Dossier Administratif</h2>
                    <p className="text-gray-500 mt-1">Gérez vos documents officiels pour votre formation</p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Progression</span>
                    <span className="text-lg font-black text-blue-600">{validatedDocsCount} / {totalRequired}</span>
                  </div>
                  <div className="w-64 h-3 bg-gray-100 rounded-full overflow-hidden border border-gray-50 p-0.5">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(37,99,235,0.3)]"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {documentTypes.map(docType => {
                  const existingDoc = documents.find(d => d.type === docType.id);
                  const isUploading = docUploading === docType.id;

                  return (
                    <div
                      key={docType.id}
                      className={`relative group rounded-2xl border-2 border-dashed p-6 transition-all duration-300 ${existingDoc?.statut === 'VALIDATED'
                          ? 'border-green-200 bg-green-50/30'
                          : existingDoc?.statut === 'REJECTED'
                            ? 'border-red-200 bg-red-50/30'
                            : existingDoc
                              ? 'border-blue-200 bg-blue-50/30'
                              : 'border-gray-200 bg-gray-50/50 hover:border-blue-300 hover:bg-blue-50/10'
                        }`}
                    >
                      <div className="flex flex-col items-center text-center space-y-4">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-300 ${existingDoc?.statut === 'VALIDATED' ? 'bg-green-100 text-green-600' :
                            existingDoc?.statut === 'REJECTED' ? 'bg-red-100 text-red-600' :
                              existingDoc ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'
                          }`}>
                          {existingDoc?.statut === 'VALIDATED' ? <CheckCircle className="w-8 h-8" /> :
                            existingDoc?.statut === 'REJECTED' ? <XCircle className="w-8 h-8" /> :
                              isUploading ? <RefreshCw className="w-8 h-8 animate-spin" /> :
                                <Upload className="w-8 h-8" />}
                        </div>

                        <div>
                          <p className="font-bold text-gray-900 text-sm leading-tight">{docType.label}</p>
                          {existingDoc && (
                            <p className="text-[10px] text-gray-500 mt-1 truncate max-w-[150px]" title={existingDoc.nomDoc}>
                              {existingDoc.nomDoc}
                            </p>
                          )}
                        </div>

                        {existingDoc ? (
                          <div className="w-full space-y-3">
                            <div className="flex items-center justify-center gap-2">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${existingDoc.statut === 'VALIDATED' ? 'bg-green-500 text-white' :
                                  existingDoc.statut === 'REJECTED' ? 'bg-red-500 text-white' :
                                    'bg-blue-500 text-white'
                                }`}>
                                {existingDoc.statut === 'VALIDATED' ? 'Validé' :
                                  existingDoc.statut === 'REJECTED' ? 'À refaire' : 'En attente'}
                              </span>
                            </div>

                            {existingDoc.statut === 'REJECTED' && existingDoc.commentaireRefus && (
                              <div className="bg-white/80 p-2 rounded-lg border border-red-100 flex items-start gap-2 text-left">
                                <AlertCircle className="w-3 h-3 text-red-500 shrink-0 mt-0.5" />
                                <p className="text-[10px] text-red-600 font-medium leading-tight">
                                  {existingDoc.commentaireRefus}
                                </p>
                              </div>
                            )}

                            <div className="flex items-center justify-center gap-2 pt-1">
                              <button
                                onClick={() => {
                                  documentService.view(existingDoc.id).catch(() => { });
                                }}
                                className="p-2 text-purple-600 hover:bg-white rounded-xl transition-all shadow-sm border border-transparent hover:border-purple-100"
                                title="Voir"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => handleDownload(existingDoc.id, existingDoc.nomDoc)}
                                className="p-2 text-blue-600 hover:bg-white rounded-xl transition-all shadow-sm border border-transparent hover:border-blue-100"
                                title="Télécharger"
                              >
                                <Download className="w-4 h-4" />
                              </button>

                              {existingDoc.statut !== 'VALIDATED' && (
                                <label className="p-2 text-orange-600 hover:bg-white rounded-xl transition-all shadow-sm border border-transparent hover:border-orange-100 cursor-pointer" title="Remplacer">
                                  <RefreshCw className="w-4 h-4" />
                                  <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, docType.id)} />
                                </label>
                              )}
                            </div>
                          </div>
                        ) : (
                          <label className="w-full cursor-pointer group/btn">
                            <div className="bg-white border border-gray-200 text-gray-600 py-2.5 px-4 rounded-xl text-xs font-bold transition-all hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:shadow-lg hover:shadow-blue-100">
                              Sélectionner
                            </div>
                            <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, docType.id)} />
                          </label>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-12 bg-blue-50 rounded-2xl p-6 flex items-start gap-4 border border-blue-100/50">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                  <AlertCircle className="w-5 h-5 text-blue-600" />
                </div>
                <div className="text-sm">
                  <h4 className="font-bold text-blue-900 mb-1">Note importante</h4>
                  <p className="text-blue-700 leading-relaxed opacity-80">
                    Vos documents doivent être scannés de manière lisible (format PDF, JPG ou PNG).
                    Une fois téléversés, ils seront vérifiés par le secrétariat. Vous recevrez une notification
                    sur cette plateforme dès qu'un document sera validé ou s'il doit être remplacé.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Code Session Registration Modal */}
      <Modal
        isOpen={showCodeModal}
        onClose={() => setShowCodeModal(false)}
        title="Détails de la Séance de Code"
      >
        {selectedCodeSeance && (
          <div className="space-y-6">
            <div className="bg-orange-50 rounded-xl p-5 border border-orange-100">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-bold text-gray-900 text-lg mb-1">{selectedCodeSeance.title}</h4>
                  <p className="text-orange-700 font-medium">Formateur: {selectedCodeSeance.instructor}</p>
                </div>
                {selectedCodeSeance.nbInscrits !== undefined && (
                  <div className={`px-3 py-1 rounded-full text-xs font-bold ${(selectedCodeSeance.nbInscrits || 0) >= (selectedCodeSeance.capaciteMax || 10) ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {selectedCodeSeance.nbInscrits}/{selectedCodeSeance.capaciteMax} places
                  </div>
                )}
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span className="capitalize">{selectedCodeSeance.day} {new Date(selectedCodeSeance.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{selectedCodeSeance.startTime} — {selectedCodeSeance.endTime}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              {selectedCodeSeance.estInscrit ? (
                <button
                  onClick={() => {
                    handleDesinscrireCode(parseInt(selectedCodeSeance.id.replace('code-', '')));
                    setShowCodeModal(false);
                  }}
                  className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition shadow-lg shadow-red-100"
                >
                  Se désinscrire
                </button>
              ) : (
                <button
                  onClick={() => {
                    handleInscrireCode(parseInt(selectedCodeSeance.id.replace('code-', '')));
                    setShowCodeModal(false);
                  }}
                  disabled={(selectedCodeSeance.nbInscrits || 0) >= (selectedCodeSeance.capaciteMax || 10)}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition disabled:opacity-50 shadow-lg shadow-blue-100"
                >
                  {(selectedCodeSeance.nbInscrits || 0) >= (selectedCodeSeance.capaciteMax || 10) ? 'Session complète' : 'S\'inscrire maintenant'}
                </button>
              )}
              <button
                onClick={() => setShowCodeModal(false)}
                className="px-6 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200 transition"
              >
                Fermer
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Request Session Modal */}
      <Modal isOpen={showRequestModal} onClose={() => setShowRequestModal(false)} title="Demander une Séance de Conduite">
        {requestError && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{requestError}</div>}
        <form onSubmit={handleRequestSession} className="space-y-4">
          {contrat && (
            <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
              Moniteur: <strong>{contrat.moniteurNom}</strong> — {contrat.permisLibelle}
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
              <input type="date" required value={requestDate} onChange={e => setRequestDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-600 focus:border-transparent" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Heure *</label>
              <input type="time" required value={requestTime} onChange={e => setRequestTime(e.target.value)}
                min="07:00" max="19:00"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-600 focus:border-transparent" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lieu de rendez-vous (optionnel)</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={requestLieu}
                onChange={e => setRequestLieu(e.target.value)}
                placeholder="Ex: Agence, Devant le lycée..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-600 focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Commentaire / Remarques (optionnel)</label>
            <textarea rows={2} value={requestComment} onChange={e => setRequestComment(e.target.value)}
              placeholder="Ex: Je préfère un parcours en ville..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-600 focus:border-transparent" />
          </div>
          {pendingCount >= 3 && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-lg text-sm">
              Vous avez déjà 3 demandes en attente. Attendez qu'elles soient traitées.
            </div>
          )}
          <div className="flex gap-3 pt-4">
            <button type="submit" disabled={requestLoading || pendingCount >= 3}
              className="flex-1 bg-cyan-600 text-white py-2.5 rounded-lg hover:bg-cyan-700 transition font-medium disabled:opacity-50">
              {requestLoading ? 'Envoi...' : 'Envoyer la demande'}
            </button>
            <button type="button" onClick={() => setShowRequestModal(false)}
              className="px-6 bg-gray-200 text-gray-700 py-2.5 rounded-lg hover:bg-gray-300 transition font-medium">
              Annuler
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
