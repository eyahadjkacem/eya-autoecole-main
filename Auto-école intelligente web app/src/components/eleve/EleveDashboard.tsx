import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Header } from '../shared/Header';
import { WeeklySchedule } from '../shared/WeeklySchedule';
import { Modal } from '../shared/Modal';
import {
  Calendar, Clock, FileText, Send, CheckCircle, XCircle, Loader2,
  Plus, Car, MapPin, ChevronRight, ChevronDown, Trash2, Upload, Download, RefreshCw, AlertCircle, Eye
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { contratService, ContratDTO } from '../../services/contratService';
import { demandeSeanceService, DemandeSeanceDTO } from '../../services/demandeSeanceService';
import { planningService, PlanningEvent } from '../../services/planningService';
import { seanceCodeService, SeanceCodeResponse } from '../../services/seanceCodeService';
import { documentService, DocumentResponse } from '../../services/documentService';
import { MobileWeeklySchedule } from '../mobile/MobileWeeklySchedule';
import { MobileTab } from '../mobile/MobileNavigation';

type TabType = 'mon-planning' | 'demander-seance' | 'seances-code' | 'mes-documents';

export function EleveDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('mon-planning');
  const [loading, setLoading] = useState(true);
  const [contrat, setContrat] = useState<ContratDTO | null>(null);
  const [allContrats, setAllContrats] = useState<ContratDTO[]>([]);
  const [demandes, setDemandes] = useState<DemandeSeanceDTO[]>([]);
  const [seancesCode, setSeancesCode] = useState<SeanceCodeResponse[]>([]);
  const [mesInscriptionsCode, setMesInscriptionsCode] = useState<SeanceCodeResponse[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'planning' | 'liste'>('planning');
  const [documents, setDocuments] = useState<DocumentResponse[]>([]);
  const [docUploading, setDocUploading] = useState<string | null>(null);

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
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      if (!user) return;
      const [contratsData, demandesData, seancesCodeData, mesInscriptionsData, docsData] = await Promise.all([
        contratService.getByEleve(user.userId),
        demandeSeanceService.getMesDemandes(),
        seanceCodeService.getSeancesDisponibles(),
        seanceCodeService.getMesInscriptions(),
        documentService.getByEleve(user.userId)
      ]);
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
    { id: 'mes-documents', label: 'Documents', icon: FileText },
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

            {allContrats.length > 1 && (
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Contrat actif :</span>
                <div className="relative">
                  <select
                    value={contrat?.id || ''}
                    onChange={(e) => {
                      const selected = allContrats.find(c => c.id === Number(e.target.value));
                      if (selected) {
                        setContrat(selected);
                        setRefreshTrigger(prev => prev + 1);
                      }
                    }}
                    className="appearance-none bg-cyan-50 border border-cyan-100 text-cyan-700 py-1.5 pl-4 pr-10 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500 transition cursor-pointer"
                  >
                    {allContrats.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.numeroContrat} — {c.permisLibelle}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-cyan-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                      className={`relative group rounded-2xl border-2 border-dashed p-6 transition-all duration-300 ${
                        existingDoc?.statut === 'VALIDATED' 
                          ? 'border-green-200 bg-green-50/30' 
                          : existingDoc?.statut === 'REJECTED'
                          ? 'border-red-200 bg-red-50/30'
                          : existingDoc 
                          ? 'border-blue-200 bg-blue-50/30'
                          : 'border-gray-200 bg-gray-50/50 hover:border-blue-300 hover:bg-blue-50/10'
                      }`}
                    >
                      <div className="flex flex-col items-center text-center space-y-4">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-300 ${
                          existingDoc?.statut === 'VALIDATED' ? 'bg-green-100 text-green-600' :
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
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                existingDoc.statut === 'VALIDATED' ? 'bg-green-500 text-white' :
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
                                   documentService.view(existingDoc.id).catch(() => {});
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
