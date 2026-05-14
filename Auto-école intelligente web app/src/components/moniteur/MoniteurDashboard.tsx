import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Header } from '../shared/Header';
import { Modal } from '../shared/Modal';
import { WeeklySchedule } from '../shared/WeeklySchedule';
import { Calendar, Users, Plus, MapPin, FileText, Car, Clock, CheckCircle, XCircle, Edit2, AlertCircle, Loader2, Trash2, Check, CheckSquare, ChevronDown } from 'lucide-react';
import { examenConduiteService, ExamenResponse } from '../../services/examenConduiteService';
import { eleveService, EleveDTO } from '../../services/eleveService';
import { planningService, PlanningEvent } from '../../services/planningService';
import { demandeSeanceService, DemandeSeanceDTO } from '../../services/demandeSeanceService';
import { seanceConduiteService } from '../../services/seanceConduiteService';
import { contratService, ContratDTO } from '../../services/contratService';
import { vehiculeService, VehiculeDTO } from '../../services/vehiculeService';
import { useAuth } from '../../contexts/AuthContext';
import { MobileWeeklySchedule } from '../mobile/MobileWeeklySchedule';
import { MobileTab } from '../mobile/MobileNavigation';

type TabType = 'planning' | 'demandes' | 'eleves' | 'seances' | 'vehicule' | 'exams';

export function MoniteurDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('planning');
  const [loading, setLoading] = useState(true);
  const [showRefusalModal, setShowRefusalModal] = useState(false);
  const [refusalTargetId, setRefusalTargetId] = useState<number | null>(null);
  const [refusalReason, setRefusalReason] = useState('');
  const [showCancelSeanceModal, setShowCancelSeanceModal] = useState(false);
  const [cancelSeanceTargetId, setCancelSeanceTargetId] = useState<number | null>(null);
  const [cancelSeanceReason, setCancelSeanceReason] = useState('');

  const [mesEleves, setMesEleves] = useState<EleveDTO[]>([]);
  const [mesContrats, setMesContrats] = useState<ContratDTO[]>([]);
  const [mesSeances, setMesSeances] = useState<any[]>([]);
  const [demandesEnAttente, setDemandesEnAttente] = useState<DemandeSeanceDTO[]>([]);
  const [monVehicule, setMonVehicule] = useState<VehiculeDTO | null>(null);
  const [planningEvents, setPlanningEvents] = useState<PlanningEvent[]>([]);

  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedDemande, setSelectedDemande] = useState<DemandeSeanceDTO | null>(null);
  const [showPresenceModal, setShowPresenceModal] = useState(false);
  const [selectedSeance, setSelectedSeance] = useState<any>(null);
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editLieu, setEditLieu] = useState('');
  const [editCommentaire, setEditCommentaire] = useState('');
  const [showAddSeanceModal, setShowAddSeanceModal] = useState(false);
  const [newSeance, setNewSeance] = useState({ contratId: '', date: '', heure: '', remarques: '', lieuRendezVous: '' });
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [showEditExamModal, setShowEditExamModal] = useState(false);
  const [examToEdit, setExamToEdit] = useState<ExamenResponse | null>(null);

  const [plannedExams, setPlannedExams] = useState<ExamenResponse[]>([]);
  const [examHistory, setExamHistory] = useState<ExamenResponse[]>([]);
  const [selectedHistoryContrat, setSelectedHistoryContrat] = useState<number>(0);
  const [activeExamTab, setActiveExamTab] = useState<'liste' | 'planifier' | 'resultats'>('liste');
  const [examForm, setExamForm] = useState({
    contratId: 0,
    dateExamen: '',
    heureExamen: '',
    centreExamen: 'Centre ATTT Ariana - Route de la Marsa',
    type: 'CONDUITE' as 'CONDUITE' | 'PARC'
  });
  const [resultForm, setResultForm] = useState({
    examenId: 0,
    resultat: 'REUSSI',
    commentaires: ''
  });

  const [vehiculeStatusForm, setVehiculeStatusForm] = useState({
    statut: 'HORS_SERVICE',
    commentaire: ''
  });
  const [upcomingSessions, setUpcomingSessions] = useState<any[]>([]);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);



  const loadData = async () => {
    setLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const [elevesData, contratsData, demandesData, planningData, myVehicule] = await Promise.all([
        eleveService.getMesElevesMoniteur(),
        contratService.getMesContratsMoniteur(),
        demandeSeanceService.getDemandesMoniteur(),
        planningService.getMonPlanningMoniteur(today),
        vehiculeService.getMonVehicule()
      ]);

      setMesEleves(elevesData);
      setMesContrats(contratsData);
      setDemandesEnAttente(demandesData.filter((d: DemandeSeanceDTO) => d.statut === 'EN_ATTENTE'));
      setPlanningEvents(planningData);

      const mappedSeances = planningData
        .filter((e: PlanningEvent) => e.type === 'cours_conduite')
        .map((e: PlanningEvent) => ({
          id: parseInt(e.id.split('-')[1]),
          eleveNom: e.title,
          date: e.date,
          heure: e.startTime,
          duree: 1,
          status: 'planifiée',
          type: 'conduite'
        }));
      setMesSeances(mappedSeances);

      setMonVehicule(myVehicule);

      setRefreshTrigger(prev => prev + 1);

      if (user) {
        loadExams();
      }

    } catch (err: any) {
      console.error(err);
      toast.error("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const loadExams = async () => {
    if (!user) return;
    try {
      const planifies = await examenConduiteService.getPlanifies(user.userId);
      setPlannedExams(planifies);
    } catch (err) {
      console.error('Erreur chargement examens:', err);
    }
  };

  const loadHistory = async (contratId: number) => {
    try {
      const history = await examenConduiteService.getHistorique(contratId);
      setExamHistory(history);
    } catch (err) {
      console.error('Erreur historique:', err);
    }
  };

  const handlePlanifyExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.contratId || !examForm.dateExamen || !examForm.heureExamen) {
      toast.warning('Veuillez remplir tous les champs obligatoires.');
      return;
    }
    try {
      await examenConduiteService.creerExamen(examForm);
      toast.success('Examen planifié avec succès !');
      loadExams();
      if (selectedHistoryContrat === examForm.contratId) {
        loadHistory(examForm.contratId);
      }
      setExamForm({
        ...examForm,
        contratId: 0,
        dateExamen: '',
        heureExamen: ''
      });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la planification.');
    }
  };

  const handleCancelExam = async (id: number) => {
    if (!confirm('Voulez-vous vraiment annuler cet examen ?')) return;
    try {
      const exam = plannedExams.find(ex => ex.id === id);
      await examenConduiteService.annulerExamen(id);
      toast.success('Examen annulé.');
      loadExams();
      if (exam && selectedHistoryContrat === exam.contratId) {
        loadHistory(exam.contratId);
      }
    } catch (err) {
      toast.error('Erreur lors de l\'annulation.');
    }
  };

  const handleSaveResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultForm.examenId) return;
    try {
      await examenConduiteService.enregistrerResultat(resultForm);
      toast.success('Résultat enregistré !');
      loadExams();
      const exam = plannedExams.find(ex => ex.id === resultForm.examenId);
      if (exam && selectedHistoryContrat === exam.contratId) {
        loadHistory(exam.contratId);
      }
      setResultForm({
        examenId: 0,
        resultat: 'REUSSI',
        commentaires: ''
      });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de l\'enregistrement du résultat.');
    }
  };

  const handleUpdateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examToEdit) return;
    try {
      await examenConduiteService.modifierExamen(examToEdit.id, {
        contratId: examToEdit.contratId,
        dateExamen: examToEdit.dateExamen,
        heureExamen: examToEdit.heureExamen,
        centreExamen: examToEdit.centreExamen || '',
        type: examToEdit.type as 'CONDUITE' | 'PARC'
      });
      toast.success('Date de l\'examen modifiée avec succès !');
      setShowEditExamModal(false);
      loadExams();
      if (selectedHistoryContrat === examToEdit.contratId) {
        loadHistory(examToEdit.contratId);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la modification.');
    }
  };

  const handleUpdateVehiculeStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!monVehicule) return;
    try {
      const updated = await vehiculeService.updateStatut(
        monVehicule.id,
        vehiculeStatusForm.statut,
        vehiculeStatusForm.commentaire
      );
      setMonVehicule(updated);
      
      if (vehiculeStatusForm.statut === 'HORS_SERVICE') {
        const prochaines = await seanceConduiteService.getUpcomingSessions();
        setUpcomingSessions(prochaines);
        if (prochaines.length > 0) {
          setShowCancelModal(true);
        } else {
          toast.success("Véhicule mis hors service. Aucune séance impactée.");
        }
      } else {
        toast.success("Statut du véhicule mis à jour !");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Erreur lors de la mise à jour du statut");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprouver = async (demandeId: number) => {
    try {
      await demandeSeanceService.approuver(demandeId);
      toast.success("Demande approuvée et séance planifiée !");
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Erreur lors de l'approbation");
    }
  };

  const handleRefuser = (demandeId: number) => {
    setRefusalTargetId(demandeId);
    setRefusalReason('');
    setShowRefusalModal(true);
  };

  const confirmRefusal = async () => {
    if (!refusalTargetId) return;
    try {
      await demandeSeanceService.refuser(refusalTargetId, refusalReason || undefined);
      toast.success("Demande refusée");
      setShowRefusalModal(false);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Erreur lors du refus");
    }
  };

  const handleModifier = (demande: DemandeSeanceDTO) => {
    setSelectedDemande(demande);
    setEditDate(demande.dateSeanceDemandee.split('T')[0]);
    const timePart = demande.dateSeanceDemandee.split('T')[1];
    setEditTime(timePart ? timePart.substring(0, 5) : '08:00');
    setEditLieu(demande.lieuRendezVous || '');
    setEditCommentaire(demande.commentaire || '');
    setModalError(null);
    setShowEditModal(true);
  };

  const handleSaveModification = async () => {
    if (!selectedDemande || !editDate || !editTime) return;
    try {
      const newDateTime = `${editDate}T${editTime}:00`;
      await demandeSeanceService.modifier(selectedDemande.id, {
        dateSeanceDemandee: newDateTime,
        lieuRendezVous: editLieu,
        commentaire: editCommentaire
      });
      toast.success("Proposition envoyée à l'élève !");
      setShowEditModal(false);
      setModalError(null);
      loadData();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data || "Erreur lors de la modification";
      setModalError(typeof msg === 'object' ? JSON.stringify(msg) : msg);
      toast.error(typeof msg === 'object' ? 'Erreur de modification' : msg);
    }
  };

  const handleOuvrirSeance = (seance: any) => {
    setSelectedSeance(seance);
    setShowPresenceModal(false);
  };

  const handleAddSeance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSeance.contratId || !newSeance.date || !newSeance.heure) return;
    try {
      const dateDebut = `${newSeance.date}T${newSeance.heure}:00`;
      await seanceConduiteService.createSeance({
        contratId: parseInt(newSeance.contratId),
        dateDebut,
        remarques: newSeance.remarques,
        lieuRendezVous: newSeance.lieuRendezVous
      });
      setShowAddSeanceModal(false);
      setNewSeance({ contratId: '', date: '', heure: '', remarques: '', lieuRendezVous: '' });
      setModalError(null);
      loadData();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data || "Erreur lors de la création de la séance";
      setModalError(typeof msg === 'object' ? JSON.stringify(msg) : msg);
    }
  };

  const handleMarquerPresence = async (status: 'PRESENT' | 'ABSENT') => {
    if (!selectedSeance) return;
    try {
      await seanceConduiteService.marquerPresence(selectedSeance.id, status);
      toast.success("Présence enregistrée !");
      setShowPresenceModal(false);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Erreur lors de l'enregistrement de la présence");
    }
  };

  const handleAnnulerSeance = (seance: any) => {
    setCancelSeanceTargetId(seance.id);
    setCancelSeanceReason('');
    setShowCancelSeanceModal(true);
  };

  const confirmSeanceCancellation = async () => {
    if (!cancelSeanceTargetId) return;
    if (!cancelSeanceReason.trim()) {
      toast.error("La raison de l'annulation est obligatoire");
      return;
    }
    try {
      await seanceConduiteService.annulerSeance(cancelSeanceTargetId, cancelSeanceReason);
      toast.success("Séance annulée");
      setShowCancelSeanceModal(false);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Erreur lors de l'annulation");
    }
  };

  const tabs: MobileTab[] = [
    { id: 'planning', label: 'Planning', icon: Calendar },
    { id: 'demandes', label: 'Demandes', icon: AlertCircle, badge: demandesEnAttente.length },
    { id: 'eleves', label: 'Contrats', icon: Users },
    { id: 'exams', label: 'Examens', icon: FileText },
    { id: 'vehicule', label: 'Véhicule', icon: Car },
  ];


  if (loading && mesEleves.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-green-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Chargement de votre espace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Espace Moniteur"
        userName={user?.nomComplet || "Moniteur"}
        role="Moniteur de Conduite"
        tabs={tabs}
        activeTab={activeTab}
        onTabSelect={(id) => setActiveTab(id as TabType)}
      />



      {/* Navigation par onglets */}
      <div className="bg-white border-b sticky top-0 z-40 hidden md:block">
        <div className="container mx-auto px-6">
          <div className="flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              if (tab.id === 'exams') {
                return (
                  <div key={tab.id} className="relative group">
                    <button
                      onClick={() => setActiveTab('exams')}
                      className={`flex items-center gap-2 px-6 py-4 font-medium transition whitespace-nowrap ${activeTab === 'exams'
                          ? 'text-green-600 border-b-2 border-green-600'
                          : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                      <Icon className="w-5 h-5" />
                      {tab.label}
                      <ChevronDown className="w-4 h-4 ml-1 transition-transform group-hover:rotate-180" />
                    </button>

                    {/* Menu déroulant au survol */}
                    <div className="absolute left-0 mt-0 w-64 bg-white border border-gray-100 rounded-b-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 py-2 border-t-2 border-t-green-600">
                      <button
                        onClick={() => { setActiveTab('exams'); setActiveExamTab('liste'); }}
                        className={`w-full text-left px-5 py-3 text-sm font-bold flex items-center gap-3 hover:bg-gray-50 transition ${activeExamTab === 'liste' ? 'text-green-600 bg-green-50/50' : 'text-gray-600'}`}
                      >
                        <div className={`w-1.5 h-1.5 rounded-full ${activeExamTab === 'liste' ? 'bg-green-600' : 'bg-transparent'}`} />
                        Liste des Examens
                      </button>
                      <button
                        onClick={() => { setActiveTab('exams'); setActiveExamTab('planifier'); }}
                        className={`w-full text-left px-5 py-3 text-sm font-bold flex items-center gap-3 hover:bg-gray-50 transition ${activeExamTab === 'planifier' ? 'text-green-600 bg-green-50/50' : 'text-gray-600'}`}
                      >
                        <div className={`w-1.5 h-1.5 rounded-full ${activeExamTab === 'planifier' ? 'bg-green-600' : 'bg-transparent'}`} />
                        Planifier un Examen
                      </button>
                      <button
                        onClick={() => { setActiveTab('exams'); setActiveExamTab('resultats'); }}
                        className={`w-full text-left px-5 py-3 text-sm font-bold flex items-center gap-3 hover:bg-gray-50 transition ${activeExamTab === 'resultats' ? 'text-green-600 bg-green-50/50' : 'text-gray-600'}`}
                      >
                        <div className={`w-1.5 h-1.5 rounded-full ${activeExamTab === 'resultats' ? 'bg-green-600' : 'bg-transparent'}`} />
                        Résultats & Historique
                      </button>
                    </div>
                  </div>
                );
              }
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition whitespace-nowrap ${activeTab === tab.id
                      ? 'text-green-600 border-b-2 border-green-600'
                      : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                  {tab.badge ? (
                    <span className="ml-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Tab: Planning */}
        {activeTab === 'planning' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Mon Planning</h2>
              <button
                onClick={() => {
                  setModalError(null);
                  setShowAddSeanceModal(true);
                }}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
              >
                <Plus className="w-5 h-5" />
                Ajouter Séance
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Séances Aujourd'hui</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {mesSeances.filter(s => s.date === new Date().toISOString().split('T')[0]).length}
                    </p>
                  </div>
                  <div className="bg-green-50 p-3 rounded-xl text-green-600">
                    <Calendar className="w-6 h-6" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Suivi des Contrats</p>
                    <p className="text-3xl font-bold text-gray-900">{mesEleves.length}</p>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
                    <Users className="w-6 h-6" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Heures (Semaine)</p>
                    <p className="text-3xl font-bold text-gray-900">{mesSeances.length}</p>
                  </div>
                  <div className="bg-purple-50 p-3 rounded-xl text-purple-600">
                    <Clock className="w-6 h-6" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Véhicule</p>
                    <p className="text-lg font-bold text-gray-900">{monVehicule?.immatriculation || "Non assigné"}</p>
                  </div>
                  <div className="bg-orange-50 p-3 rounded-xl text-orange-600">
                    <Car className="w-6 h-6" />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="hidden md:block">
                <WeeklySchedule
                  fetchEvents={async (weekStartStr) => {
                    return await planningService.getMonPlanningMoniteur(weekStartStr);
                  }}
                  refreshTrigger={refreshTrigger}
                  currentWeek="Mon Planning"
                  onEventClick={(event) => {
                    setSelectedSeance({
                      id: parseInt(event.id.split('-')[1]),
                      eleveNom: event.title,
                      date: event.date,
                      heure: event.startTime
                    });
                    setShowPresenceModal(true);
                  }}
                />
              </div>
              <div className="md:hidden">
                <MobileWeeklySchedule
                  fetchEvents={async (weekStartStr) => {
                    return await planningService.getMonPlanningMoniteur(weekStartStr);
                  }}
                  refreshTrigger={refreshTrigger}
                  onEventClick={(event) => {
                    setSelectedSeance({
                      id: parseInt(event.id.split('-')[1]),
                      eleveNom: event.title,
                      date: event.date,
                      heure: event.startTime
                    });
                    setShowPresenceModal(true);
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab: Demandes en attente */}
        {activeTab === 'demandes' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Demandes de séances</h2>
            {demandesEnAttente.length === 0 ? (
              <div className="bg-white rounded-xl p-12 text-center border-2 border-dashed border-gray-200">
                <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">Aucune demande en attente</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {demandesEnAttente.map((demande) => (
                  <div key={demande.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition group">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 md:w-14 h-12 md:h-14 bg-green-50 rounded-full flex items-center justify-center text-green-600 font-bold text-lg md:text-xl border border-green-100">
                        {demande.eleveNom.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 group-hover:text-green-600 transition">{demande.eleveNom}</p>
                        <p className="text-sm text-gray-500">Demande du {new Date(demande.dateDemande).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center gap-2 text-sm text-gray-700 mb-2">
                        <Calendar className="w-4 h-4 text-green-600" />
                        <span className="font-medium">{new Date(demande.dateSeanceDemandee).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Clock className="w-4 h-4 text-green-600" />
                        <span className="font-medium">{demande.dateSeanceDemandee.split('T')[1].substring(0, 5)}</span>
                      </div>
                      {demande.commentaire && (
                        <p className="mt-3 text-xs text-gray-500 italic">"{demande.commentaire}"</p>
                      )}
                    </div>

                    {demande.solde < 0 && (
                      <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-700 animate-pulse">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <div className="text-xs">
                          <p className="font-bold uppercase tracking-wider">Attention : Élève en dette</p>
                          <p className="font-medium">Solde actuel : {demande.solde} TND</p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleApprouver(demande.id)}
                        className="flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-lg hover:bg-green-700 transition font-medium shadow-sm"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approuver
                      </button>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleModifier(demande)}
                          className="flex items-center justify-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-100 transition text-sm font-medium"
                        >
                          <Edit2 className="w-4 h-4" />
                          Modifier
                        </button>
                        <button
                          onClick={() => handleRefuser(demande.id)}
                          className="flex items-center justify-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition text-sm font-medium"
                        >
                          <XCircle className="w-4 h-4" />
                          Refuser
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'eleves' && (
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Suivi des Contrats Élèves</h2>
                <p className="text-sm text-gray-500 mt-1">Liste de vos élèves et progression de leurs séances</p>
              </div>
              <div className="bg-green-50 px-4 py-2 rounded-xl border border-green-100">
                <span className="text-green-700 font-bold">{mesContrats.length}</span>
                <span className="text-green-600 text-sm ml-2 font-medium">Contrats actifs</span>
              </div>
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50">
                    <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Élève</th>
                    <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Contact</th>
                    <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">N° Contrat</th>
                    <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Permis</th>
                    <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Séances Faites</th>
                    <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {mesContrats.map((contrat) => (
                    <tr key={contrat.id} className="hover:bg-green-50/30 transition group">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold text-sm border border-green-200">
                            {contrat.eleveNom.charAt(0)}
                          </div>
                          <span className="font-bold text-gray-900">{contrat.eleveNom}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="space-y-1">
                          <p className="text-sm text-gray-600 flex items-center gap-2">
                            <span className="text-gray-400">📞</span> {contrat.eleveTelephone || 'N/A'}
                          </p>
                          <p className="text-[10px] text-gray-400 flex items-center gap-2">
                            <span className="text-gray-400">📧</span> {contrat.eleveEmail || 'N/A'}
                          </p>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-sm font-medium text-gray-600">
                        {contrat.numeroContrat}
                      </td>
                      <td className="px-8 py-5">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold border border-blue-100">
                          {contrat.permisLibelle}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center font-black text-gray-900">
                            {contrat.nbSeancesConduite}
                          </div>
                          <div className="flex-1 h-1.5 bg-gray-100 rounded-full max-w-[60px] overflow-hidden">
                            <div
                              className="h-full bg-green-500 rounded-full"
                              style={{ width: `${Math.min((contrat.nbSeancesConduite / 30) * 100, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${contrat.statut === 'ACTIF' ? 'bg-green-50 text-green-700 border-green-200' :
                            contrat.statut === 'INSCRIT' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                              'bg-gray-50 text-gray-500 border-gray-200'
                          }`}>
                          {contrat.statut}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden p-4 space-y-4">
              {mesContrats.map((contrat) => (
                <div key={contrat.id} className="bg-gray-50 rounded-2xl p-4 border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-700 font-bold text-sm">
                      {contrat.eleveNom.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{contrat.eleveNom}</h4>
                      <p className="text-xs text-gray-500">{contrat.numeroContrat}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-white p-2 rounded-lg border border-gray-100">
                      <p className="text-[10px] text-gray-400 uppercase font-bold">Permis</p>
                      <p className="text-xs font-bold text-blue-600">{contrat.permisLibelle}</p>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-gray-100">
                      <p className="text-[10px] text-gray-400 uppercase font-bold">Séances</p>
                      <p className="text-xs font-bold text-gray-900">{contrat.nbSeancesConduite} effectuées</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-2 text-gray-600">
                      <span>📞 {contrat.eleveTelephone || 'N/A'}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${contrat.statut === 'ACTIF' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                      {contrat.statut}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {mesContrats.length === 0 && (
              <div className="text-center py-20 bg-white">
                <Users className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-900">Aucun contrat trouvé</h3>
                <p className="text-gray-500 text-sm">Vous n'avez pas encore d'élèves assignés.</p>
              </div>
            )}
          </div>
        )}


        {/* Tab: Véhicule */}
        {activeTab === 'vehicule' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Mon Véhicule de Travail</h2>
            {monVehicule ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                  <div className="flex items-center gap-6 mb-8">
                    <div className="w-20 h-20 bg-green-50 rounded-2xl flex items-center justify-center border border-green-100">
                      <Car className="w-10 h-10 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">{monVehicule.marque} {monVehicule.modele}</h3>
                      <p className="text-gray-500 font-mono bg-gray-100 px-2 py-0.5 rounded mt-1 inline-block">{monVehicule.immatriculation}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between p-4 bg-gray-50 rounded-xl">
                      <span className="text-gray-500">Date d'achat</span>
                      <span className="font-bold text-gray-900">{monVehicule.dateAchat ? new Date(monVehicule.dateAchat).getFullYear() : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between p-4 bg-gray-50 rounded-xl">
                      <span className="text-gray-500">Kilométrage</span>
                      <span className="font-bold text-gray-900">{monVehicule.kilometrage} km</span>
                    </div>
                    <div className="flex justify-between p-4 bg-gray-50 rounded-xl items-center">
                      <span className="text-gray-500">Statut</span>
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider">
                        {monVehicule.statut || 'Disponible'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                  <h4 className="text-lg font-bold text-gray-900 mb-6">Mettre à jour le statut</h4>
                  <form onSubmit={handleUpdateVehiculeStatus} className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Nouveau Statut</label>
                      <select
                        value={vehiculeStatusForm.statut}
                        onChange={(e) => setVehiculeStatusForm({ ...vehiculeStatusForm, statut: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition"
                      >
                        <option value="DISPONIBLE">DISPONIBLE</option>
                        <option value="HORS_SERVICE">HORS SERVICE</option>
                        <option value="EN_UTILISATION">EN UTILISATION</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Commentaires / Raison</label>
                      <textarea
                        rows={3}
                        value={vehiculeStatusForm.commentaire}
                        onChange={(e) => setVehiculeStatusForm({ ...vehiculeStatusForm, commentaire: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition resize-none"
                        placeholder="Détails de l'état du véhicule..."
                      ></textarea>
                    </div>
                    <button type="submit" className="w-full bg-gray-900 text-white py-3 rounded-xl font-bold hover:bg-black transition shadow-lg">
                      Enregistrer les modifications
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center border-2 border-dashed border-gray-100">
                <Car className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">Aucun véhicule ne vous est actuellement assigné</p>
              </div>
            )}
          </div>
        )}

        {/* Tab: Examens - Design Polonais & Minimaliste */}
        {activeTab === 'exams' && (
          <div className="space-y-8 animate-in fade-in duration-500 pb-20">
            {/* Header épuré et compact */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 tracking-tight">
                  {activeExamTab === 'liste' && "Liste des Examens"}
                  {activeExamTab === 'planifier' && "Planification d'Examen"}
                  {activeExamTab === 'resultats' && "Résultats & Historique"}
                </h2>
                <div className="h-1 w-8 bg-green-600 rounded-full mt-1" />
              </div>
            </div>

            {activeExamTab === 'liste' && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {/* 1. TOUS LES EXAMENS PLANIFIÉS */}
                <div className="bg-orange-50 px-8 py-5 border-b border-orange-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-orange-100 rounded-xl">
                      <Clock className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-orange-900">Tous les Examens Planifiés</h3>
                      <p className="text-sm text-orange-700">Vue d'ensemble de vos élèves pour les prochains jours</p>
                    </div>
                  </div>
                  <span className="bg-orange-200 text-orange-800 text-xs font-bold px-3 py-1 rounded-full">
                    {plannedExams.length} EN ATTENTE
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Élève</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date & Heure</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Centre d'examen</th>
                        <th className="px-8 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {plannedExams.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-8 py-16 text-center text-gray-500 italic font-medium">
                            Aucun examen planifié actuellement.
                          </td>
                        </tr>
                      ) : (
                        plannedExams.map((ex) => (
                          <tr key={ex.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600 font-bold">
                                  {ex.eleveNom.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-bold text-gray-900">{ex.eleveNom}</p>
                                  <p className="text-xs text-gray-500 font-medium">{ex.contratNumero}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <p className="font-bold text-gray-900">{ex.dateExamen}</p>
                              <p className="text-xs text-gray-500 font-medium">{ex.heureExamen}</p>
                            </td>
                            <td className="px-8 py-5">
                              <span className={`px-3 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider ${ex.type === 'PARC' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                                }`}>
                                {ex.type}
                              </span>
                            </td>
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-2 text-gray-600 text-sm font-medium">
                                <MapPin className="w-4 h-4 text-gray-400" />
                                {ex.centreExamen}
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <div className="flex justify-center gap-3">
                                <button
                                  onClick={() => {
                                    setExamToEdit(ex);
                                    setShowEditExamModal(true);
                                  }}
                                  className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                  title="Modifier la date"
                                >
                                  <Calendar className="w-5 h-5" />
                                </button>
                                {new Date(`${ex.dateExamen}T${ex.heureExamen}`) > new Date() && (
                                  <button
                                    onClick={() => handleCancelExam(ex.id)}
                                    className="p-2.5 text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                    title="Annuler"
                                  >
                                    <XCircle className="w-5 h-5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeExamTab === 'planifier' && (
              <div className="max-w-3xl mx-auto w-full">
                {/* 2. PLANIFIER UN EXAMEN */}
                <div id="planning-form" className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/30">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-orange-600 rounded-2xl shadow-lg shadow-orange-100">
                        <Plus className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Planifier un Examen</h3>
                        <p className="text-sm text-gray-500">Programmer une nouvelle date de passage</p>
                      </div>
                    </div>

                    {/* Switch Park / Circulation */}
                    <div className="flex bg-gray-100 p-1.5 rounded-xl border border-gray-200 shadow-inner">
                      <button
                        onClick={() => setExamForm({ ...examForm, type: 'PARC' })}
                        className={`px-5 py-2 text-xs font-bold rounded-lg transition-all duration-300 ${examForm.type === 'PARC' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                      >
                        PARK
                      </button>
                      <button
                        onClick={() => setExamForm({ ...examForm, type: 'CONDUITE' })}
                        className={`px-5 py-2 text-xs font-bold rounded-lg transition-all duration-300 ${examForm.type === 'CONDUITE' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                      >
                        CIRCU
                      </button>
                    </div>
                  </div>

                  <form className="p-8 space-y-8" onSubmit={handlePlanifyExam}>
                    <div className="grid grid-cols-1 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">1. Choisir l'élève / Contrat</label>
                        <select
                          value={examForm.contratId}
                          onChange={(e) => setExamForm({ ...examForm, contratId: parseInt(e.target.value) })}
                          className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none transition-all font-medium text-gray-900 shadow-inner"
                        >
                          <option value="0">Sélectionner un contrat actif...</option>
                          {mesContrats.map(c => (
                            <option key={c.id} value={c.id}>{c.eleveNom} — {c.numeroContrat}</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">2. Date de l'examen</label>
                          <input
                            type="date"
                            value={examForm.dateExamen}
                            onChange={(e) => setExamForm({ ...examForm, dateExamen: e.target.value })}
                            className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none transition-all font-medium text-gray-900 shadow-inner"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">3. Heure</label>
                          <input
                            type="time"
                            value={examForm.heureExamen}
                            onChange={(e) => setExamForm({ ...examForm, heureExamen: e.target.value })}
                            className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none transition-all font-medium text-gray-900 shadow-inner"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">4. Centre d'examen</label>
                        <input
                          type="text"
                          value={examForm.centreExamen}
                          onChange={(e) => setExamForm({ ...examForm, centreExamen: e.target.value })}
                          placeholder="Ex: Ariana Route de la Marsa..."
                          className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none transition-all font-medium text-gray-900 shadow-inner"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-4 bg-orange-600 text-white rounded-2xl font-bold shadow-xl shadow-orange-100 hover:bg-orange-700 transition-all transform active:scale-95"
                    >
                      PLANIFIER MAINTENANT
                    </button>
                  </form>
                </div>
              </div>
            )}

            {activeExamTab === 'resultats' && (
              <div className="max-w-3xl mx-auto w-full space-y-8">
                {/* 3. SAISIE DES RÉSULTATS */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-8 border-b border-gray-100 flex items-center gap-4 bg-gray-50/30">
                    <div className="p-3 bg-gray-900 rounded-2xl shadow-lg shadow-gray-200">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Saisie des Résultats</h3>
                      <p className="text-sm text-gray-500">Enregistrer l'issue des examens passés</p>
                    </div>
                  </div>

                  <form className="p-8 space-y-8" onSubmit={handleSaveResult}>
                    <div className="grid grid-cols-1 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Choisir l'examen à noter</label>
                        <select
                          value={resultForm.examenId}
                          onChange={(e) => setResultForm({ ...resultForm, examenId: parseInt(e.target.value) })}
                          className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-gray-900 outline-none transition-all font-medium text-gray-900 shadow-inner"
                        >
                          <option value="0">Sélectionner un examen en attente...</option>
                          {plannedExams.map(ex => (
                            <option key={ex.id} value={ex.id}>{ex.eleveNom} — {ex.type} ({ex.dateExamen})</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setResultForm({ ...resultForm, resultat: 'REUSSI' })}
                          className={`py-4 rounded-2xl font-bold border-2 transition-all duration-300 ${resultForm.resultat === 'REUSSI' ? 'bg-green-50 border-green-500 text-green-700 shadow-inner' : 'bg-white border-gray-50 text-gray-300 hover:border-gray-200'}`}
                        >
                          RÉUSSI
                        </button>
                        <button
                          type="button"
                          onClick={() => setResultForm({ ...resultForm, resultat: 'ECHOUE' })}
                          className={`py-4 rounded-2xl font-bold border-2 transition-all duration-300 ${resultForm.resultat === 'ECHOUE' ? 'bg-red-50 border-red-500 text-red-700 shadow-inner' : 'bg-white border-gray-50 text-gray-300 hover:border-gray-200'}`}
                        >
                          ÉCHOUÉ
                        </button>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Observations (Optionnel)</label>
                        <textarea
                          rows={3}
                          value={resultForm.commentaires}
                          onChange={(e) => setResultForm({ ...resultForm, commentaires: e.target.value })}
                          placeholder="Performance, points à améliorer..."
                          className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-gray-900 outline-none transition-all font-medium text-gray-900 shadow-inner"
                        ></textarea>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all shadow-xl shadow-gray-100 transform active:scale-95"
                    >
                      VALIDER LE RÉSULTAT
                    </button>
                  </form>
                </div>

                {/* 4. HISTORIQUE COMPLET */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-8 border-b border-gray-100 flex items-center gap-4 bg-gray-50/30">
                    <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-100">
                      <Clock className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Historique Complet</h3>
                      <p className="text-sm text-gray-500">Parcourir tous les passages passés d'un contrat</p>
                    </div>
                  </div>

                  <div className="p-8">
                    <div className="max-w-md mb-8">
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Rechercher par Contrat</label>
                      <select
                        value={selectedHistoryContrat}
                        onChange={(e) => {
                          const id = parseInt(e.target.value);
                          setSelectedHistoryContrat(id);
                          if (id) loadHistory(id);
                        }}
                        className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-gray-900 shadow-inner"
                      >
                        <option value="0">Sélectionner un contrat...</option>
                        {mesContrats.map(c => (
                          <option key={c.id} value={c.id}>{c.eleveNom} — {c.numeroContrat}</option>
                        ))}
                      </select>
                    </div>

                    <div className="border border-gray-50 rounded-[1.5rem] overflow-hidden shadow-inner">
                      <table className="w-full">
                        <thead className="bg-gray-50/50">
                          <tr>
                            <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Type</th>
                            <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Date & Heure</th>
                            <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Centre</th>
                            <th className="px-8 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Résultat</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {!selectedHistoryContrat ? (
                            <tr>
                              <td colSpan={4} className="px-8 py-12 text-center text-gray-400 font-medium italic">
                                Sélectionnez un contrat pour afficher ses données.
                              </td>
                            </tr>
                          ) : examHistory.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="px-8 py-12 text-center text-gray-400 font-medium italic">
                                Aucun examen trouvé pour ce contrat.
                              </td>
                            </tr>
                          ) : (
                            examHistory.map((ex) => (
                              <tr key={ex.id} className="hover:bg-gray-50/30 transition-colors">
                                <td className="px-8 py-5">
                                  <span className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest ${ex.type === 'PARC' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                    {ex.type}
                                  </span>
                                </td>
                                <td className="px-8 py-5">
                                  <p className="font-bold text-gray-900">{ex.dateExamen}</p>
                                  <p className="text-xs text-gray-500 font-medium">{ex.heureExamen}</p>
                                </td>
                                <td className="px-8 py-5 text-sm font-medium text-gray-600">
                                  {ex.centreExamen}
                                </td>
                                <td className="px-8 py-5 text-center">
                                  <span className={`px-4 py-1.5 rounded-full text-[11px] font-bold tracking-tight shadow-sm ${ex.statut === 'REUSSI' ? 'bg-green-100 text-green-700' :
                                      ex.statut === 'ECHOUE' ? 'bg-red-100 text-red-700' :
                                        'bg-gray-100 text-gray-700'
                                    }`}>
                                    {ex.statut}
                                  </span>
                                </td>
                              </tr>
                            ))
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
      </div>

      {/* Modals */}
      {showPresenceModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-green-600" />
              Gérer la séance
            </h3>

            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <p className="text-sm text-gray-500 mb-1">Élève</p>
              <p className="font-bold text-lg text-gray-900">{selectedSeance?.eleveNom}</p>
              <div className="flex gap-4 mt-2 text-xs font-medium text-gray-600">
                <span>{selectedSeance?.date}</span>
                <span>{selectedSeance?.heure}</span>
              </div>
            </div>

            <div className="space-y-6">
              {selectedSeance && new Date(`${selectedSeance.date}T${selectedSeance.heure}`) > new Date() ? (
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-blue-700">
                      Cette séance est planifiée dans le futur. Vous pourrez marquer la présence une fois l'heure de début atteinte.
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-bold text-gray-700 mb-3">Marquer la présence :</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleMarquerPresence('PRESENT')}
                      className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition shadow-sm flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="w-5 h-5" /> Présent
                    </button>
                    <button
                      onClick={() => handleMarquerPresence('ABSENT')}
                      className="w-full bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition shadow-sm flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-5 h-5" /> Absent
                    </button>
                  </div>
                </div>
              )}

              <div className="border-t border-gray-100 pt-4">
                <p className="text-sm font-bold text-gray-700 mb-3">Autres actions :</p>
                {selectedSeance && new Date(`${selectedSeance.date}T${selectedSeance.heure}`) > new Date() && (
                  <button
                    onClick={() => {
                      handleAnnulerSeance(selectedSeance);
                      setShowPresenceModal(false);
                    }}
                    className="w-full bg-white border-2 border-red-100 text-red-600 py-3 rounded-xl font-bold hover:bg-red-50 transition shadow-sm flex items-center justify-center gap-2 mb-3"
                  >
                    <Trash2 className="w-5 h-5" /> Annuler la séance
                  </button>
                )}
                <button
                  onClick={() => setShowPresenceModal(false)}
                  className="w-full text-gray-500 py-3 font-semibold hover:text-gray-700 transition"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showEditModal && selectedDemande && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Proposer une nouvelle date</h3>
            <p className="text-sm text-gray-500 mb-6">L'élève <strong>{selectedDemande.eleveNom}</strong> sera notifié et devra accepter ou refuser votre proposition.</p>

            {selectedDemande.solde < 0 && (
              <div className="mb-6 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-700 animate-pulse">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <div className="text-xs">
                  <p className="font-bold uppercase tracking-wider text-[10px]">Dette détectée</p>
                  <p className="font-medium">Cet élève doit {Math.abs(selectedDemande.solde)} TND</p>
                </div>
              </div>
            )}
            
            {modalError && (
              <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm animate-in fade-in slide-in-from-top-1">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span className="font-bold">{modalError}</span>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Date</label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Heure</label>
                  <input
                    type="time"
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    min="07:00" max="19:00"
                    className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Lieu de rendez-vous (optionnel)</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={editLieu}
                    onChange={(e) => setEditLieu(e.target.value)}
                    placeholder="Ex: Agence, Domicile..."
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Commentaires / Remarques (optionnel)</label>
                <textarea
                  value={editCommentaire}
                  onChange={(e) => setEditCommentaire(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition font-medium"
                  rows={2}
                ></textarea>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSaveModification}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg"
                >
                  Envoyer la proposition
                </button>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-200 transition"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddSeanceModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Plus className="w-6 h-6 text-green-600" />
              Ajouter une séance
            </h3>

            {modalError && (
              <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm animate-in fade-in slide-in-from-top-1">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span className="font-bold">{modalError}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleAddSeance} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Contrat de l'Élève</label>
                <select
                  required
                  value={newSeance.contratId}
                  onChange={(e) => setNewSeance({ ...newSeance, contratId: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition font-medium"
                >
                  <option value="">Sélectionner un contrat actif</option>
                  {mesContrats.map(contrat => (
                    <option key={contrat.id} value={contrat.id}>
                      {contrat.eleveNom} - {contrat.permisLibelle}
                    </option>
                  ))}
                </select>
                {newSeance.contratId && mesContrats.find(c => c.id === parseInt(newSeance.contratId))?.solde! < 0 && (
                  <div className="mt-2 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-700 animate-in slide-in-from-top-1">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="text-xs font-bold uppercase tracking-wider">
                      Dette détectée : {mesContrats.find(c => c.id === parseInt(newSeance.contratId))?.solde} TND
                    </p>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Date</label>
                  <input
                    required
                    type="date"
                    value={newSeance.date}
                    onChange={(e) => setNewSeance({ ...newSeance, date: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Heure de début</label>
                  <input
                    required
                    type="time"
                    value={newSeance.heure}
                    onChange={(e) => setNewSeance({ ...newSeance, heure: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Lieu de rendez-vous (optionnel)</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={newSeance.lieuRendezVous}
                    onChange={(e) => setNewSeance({ ...newSeance, lieuRendezVous: e.target.value })}
                    placeholder="Ex: Agence, Devant le lycée..."
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Remarques (optionnel)</label>
                <textarea
                  value={newSeance.remarques}
                  onChange={(e) => setNewSeance({ ...newSeance, remarques: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition font-medium"
                  rows={3}
                ></textarea>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition shadow-lg"
                >
                  Créer
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddSeanceModal(false)}
                  className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-200 transition"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Modification Examen */}
      {showEditExamModal && examToEdit && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-blue-600" />
              Modifier l'Examen
            </h3>
            <form onSubmit={handleUpdateExam} className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-xl mb-4">
                <p className="text-sm text-gray-500">Élève</p>
                <p className="font-bold text-lg text-gray-900">{examToEdit.eleveNom}</p>
                <p className="text-xs text-blue-600 font-bold mt-1 uppercase tracking-wider">{examToEdit.type}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Date</label>
                  <input
                    required
                    type="date"
                    value={examToEdit.dateExamen}
                    onChange={(e) => setExamToEdit({ ...examToEdit, dateExamen: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Heure</label>
                  <input
                    required
                    type="time"
                    value={examToEdit.heureExamen}
                    onChange={(e) => setExamToEdit({ ...examToEdit, heureExamen: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Centre d'examen</label>
                <input
                  type="text"
                  value={examToEdit.centreExamen || ''}
                  onChange={(e) => setExamToEdit({ ...examToEdit, centreExamen: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition font-medium"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg"
                >
                  Enregistrer
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditExamModal(false)}
                  className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-200 transition"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Annulation Séances Suite Hors Service */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-2xl animate-in fade-in zoom-in duration-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-red-100 rounded-xl text-red-600">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Séances à annuler</h3>
                  <p className="text-sm text-gray-500">Le véhicule est hors service. Veuillez annuler les séances impactées.</p>
                </div>
              </div>
              <button onClick={() => setShowCancelModal(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 pr-2 space-y-3">
              {upcomingSessions.map((seance) => (
                <div key={seance.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 group hover:border-red-200 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex flex-col items-center justify-center border border-gray-100">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">{new Date(seance.dateDebut).toLocaleDateString('fr-FR', { month: 'short' })}</span>
                      <span className="text-lg font-black text-gray-900 leading-none">{new Date(seance.dateDebut).getDate()}</span>
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{seance.eleveNom}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-green-600" />
                        {new Date(seance.dateDebut).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  
                  {seance.statut === 'ANNULEE' ? (
                    <span className="flex items-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 px-3 py-1.5 rounded-lg border border-red-100">
                      <Check className="w-3.5 h-3.5" /> ANNULÉE
                    </span>
                  ) : (
                    <button
                      onClick={async () => {
                        try {
                          await seanceConduiteService.annulerSeance(seance.id, "Véhicule Hors Service: " + vehiculeStatusForm.commentaire);
                          setUpcomingSessions(prev => prev.map(s => s.id === seance.id ? { ...s, statut: 'ANNULEE' } : s));
                          toast.success("Séance annulée et élève notifié.");
                        } catch (err) {
                          toast.error("Erreur lors de l'annulation");
                        }
                      }}
                      className="px-4 py-2 bg-white text-red-600 border border-red-200 rounded-lg text-sm font-bold hover:bg-red-600 hover:text-white transition-all shadow-sm"
                    >
                      Annuler
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  loadData();
                }}
                className="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition shadow-lg"
              >
                Terminer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modale de Refus */}
      <Modal isOpen={showRefusalModal} onClose={() => setShowRefusalModal(false)} title="Refuser la demande">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Veuillez indiquer la raison du refus (optionnel).</p>
          <textarea
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-600 outline-none"
            rows={3}
            value={refusalReason}
            onChange={(e) => setRefusalReason(e.target.value)}
            placeholder="Ex: Créneau indisponible..."
          />
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowRefusalModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">Annuler</button>
            <button onClick={confirmRefusal} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">Confirmer le refus</button>
          </div>
        </div>
      </Modal>

      {/* Modale d'Annulation de Séance */}
      <Modal isOpen={showCancelSeanceModal} onClose={() => setShowCancelSeanceModal(false)} title="Annuler la séance">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Veuillez indiquer la raison de l'annulation (obligatoire).</p>
          <textarea
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-600 outline-none"
            rows={3}
            value={cancelSeanceReason}
            onChange={(e) => setCancelSeanceReason(e.target.value)}
            placeholder="Ex: Véhicule en panne..."
          />
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowCancelSeanceModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">Fermer</button>
            <button onClick={confirmSeanceCancellation} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">Confirmer l'annulation</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}