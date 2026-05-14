import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Header } from '../shared/Header';
import { WeeklySchedule } from '../shared/WeeklySchedule';
import { Calendar, Users, CheckSquare, FileText, BookOpen, Plus, X, Clock, Check, FileCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { seanceCodeService, SeanceCodeResponse } from '../../services/seanceCodeService';
import { planningService, PlanningEvent } from '../../services/planningService';
import { contratService, ContratDTO } from '../../services/contratService';
import { MobileWeeklySchedule } from '../mobile/MobileWeeklySchedule';
import { MobileTab } from '../mobile/MobileNavigation';

type TabType = 'planning' | 'seances' | 'presence' | 'exams' | 'mes-eleves';

export function FormateurDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('planning');
  const [presences, setPresences] = useState<{ [key: string]: boolean }>({});
  const [showCreateSeanceModal, setShowCreateSeanceModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [seances, setSeances] = useState<SeanceCodeResponse[]>([]);
  const [planningEvents, setPlanningEvents] = useState<PlanningEvent[]>([]);
  const [selectedSeanceId, setSelectedSeanceId] = useState<number | null>(null);
  const [inscrits, setInscrits] = useState<any[]>([]);
  const [inscritsLoading, setInscritsLoading] = useState(false);
  const [mesContrats, setMesContrats] = useState<ContratDTO[]>([]);
  const [mesContratsLoading, setMesContratsLoading] = useState(false);
  const [mesExamensPlanifies, setMesExamensPlanifies] = useState<any[]>([]);
  const [editingExam, setEditingExam] = useState<any | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeExamSection, setActiveExamSection] = useState<'global' | 'planifier' | 'resultats' | 'historique'>('global');
  const [showExamDropdown, setShowExamDropdown] = useState(false);

  // History Section State
  const [historyEleveId, setHistoryEleveId] = useState<number | null>(null);
  const [historyContratId, setHistoryContratId] = useState<number | null>(null);
  const [historyContrats, setHistoryContrats] = useState<any[]>([]);
  const [fullExamHistory, setFullExamHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Derived unique students for dropdowns
  const mesEleves = Array.from(new Map(mesContrats.map(c => [c.eleveId, {
    id: c.eleveId,
    prenom: c.eleveNom.split(' ')[0],
    nom: c.eleveNom.split(' ').slice(1).join(' ')
  }])).values());

  const [selectedEleve, setSelectedEleve] = useState<any | null>(null);
  const [showEleveModal, setShowEleveModal] = useState(false);

  const [newSeance, setNewSeance] = useState({
    date: '',
    heure: '',
    capaciteMax: 15,
  });

  const [examState, setExamState] = useState({
    eleveId: 0,
    contratId: 0,
    dateExamen: '',
    heureExamen: '10:00',
    centreExamen: 'Centre Principal',
  });

  const [examResultState, setExamResultState] = useState({
    eleveId: 0,
    contratId: 0,
    resultat: ''
  });

  const [creationContrats, setCreationContrats] = useState<any[]>([]);
  const [resultatContrats, setResultatContrats] = useState<any[]>([]);
  const [lastExam, setLastExam] = useState<any | null>(null);
  const [lastExamResultat, setLastExamResultat] = useState<any | null>(null);
  const [examHistory, setExamHistory] = useState<any[]>([]);
  const [loadingExam, setLoadingExam] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [seancesData, planningData, contractsData, examsData] = await Promise.all([
        seanceCodeService.getMesSeances(),
        planningService.getFormateurPlanning(new Date().toISOString().split('T')[0]),
        contratService.getMesContratsFormateurCode(),
        seanceCodeService.getMesExamensPlanifies()
      ]);
      setSeances(seancesData);
      setPlanningEvents(planningData);
      setMesContrats(contractsData);
      setMesExamensPlanifies(examsData);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const fetchInscrits = async () => {
      if (!selectedSeanceId) {
        setInscrits([]);
        return;
      }
      try {
        setInscritsLoading(true);
        const data = await seanceCodeService.getInscrits(selectedSeanceId);
        setInscrits(data);

        // Initialize presences from backend
        const initialPresences: Record<string, boolean> = {};
        data.forEach((inscription: any) => {
          if (inscription.eleve) {
            initialPresences[inscription.eleve.id.toString()] = inscription.statutPresence === 'PRESENT';
          } else {
            // Fallback for old API format
            initialPresences[inscription.id.toString()] = inscription.statutPresence === 'PRESENT';
          }
        });
        setPresences(initialPresences);
      } catch (error) {
        console.error('Erreur inscrits:', error);
      } finally {
        setInscritsLoading(false);
      }
    };
    fetchInscrits();
  }, [selectedSeanceId]);

  const togglePresence = (eleveId: string) => {
    setPresences((prev) => ({
      ...prev,
      [eleveId]: !prev[eleveId],
    }));
  };

  const handleCreateSeance = async () => {
    try {
      const dateDebut = `${newSeance.date}T${newSeance.heure}:00`;
      await seanceCodeService.create({
        dateDebut,
        capaciteMax: newSeance.capaciteMax
      });
      setShowCreateSeanceModal(false);
      setNewSeance({
        date: '',
        heure: '',
        capaciteMax: 15,
      });
      fetchData();
    } catch (error) {
      toast.error('Erreur lors de la création de la séance');
    }
  };

  const tabs = [
    { id: 'planning', label: 'Planning', icon: Calendar },
    { id: 'presence', label: 'Présence', icon: CheckSquare },
    { id: 'mes-eleves', label: 'Contrats', icon: Users },
    { id: 'exams', label: 'Examens', icon: FileText, subSections: [
      { id: 'global', label: 'Calendrier des Examens', icon: Calendar },
      { id: 'planifier', label: 'Planifier un Examen', icon: Plus },
      { id: 'resultats', label: 'Enregistrer Résultats', icon: FileCheck },
      { id: 'historique', label: 'Historique Complet', icon: Clock }
    ] },
  ];

  const handleEleveSelection = async (eleveId: number, type: 'creation' | 'resultat') => {
    try {
      const contrats = await seanceCodeService.getContratsByEleve(eleveId);
      // Filter for this formateur using userId
      const filtered = contrats.filter(c => c.formateurCodeId === user?.userId);

      if (type === 'creation') {
        const selectedContratId = filtered[0]?.id || 0;
        setExamState({ ...examState, eleveId, contratId: selectedContratId });
        setCreationContrats(filtered);
        if (selectedContratId) fetchLastExam(selectedContratId, 'creation');
      } else {
        const selectedContratId = filtered[0]?.id || 0;
        setExamResultState({ ...examResultState, eleveId, contratId: selectedContratId });
        setResultatContrats(filtered);
        if (selectedContratId) fetchLastExam(selectedContratId, 'resultat');
      }
    } catch (error) {
      console.error('Erreur chargement contrats:', error);
    }
  };

  const fetchLastExam = async (contratId: number, type: 'creation' | 'resultat') => {
    try {
      setLoadingExam(true);
      const [last, history] = await Promise.all([
        seanceCodeService.getDernierExamen(contratId),
        seanceCodeService.getHistoriqueExamens(contratId)
      ]);

      if (type === 'creation') setLastExam(last);
      else setLastExamResultat(last);

      setExamHistory(history);
    } catch (error) {
      console.error('Erreur chargement examen:', error);
    } finally {
      setLoadingExam(false);
    }
  };

  const handleAnnulerExamen = async (contratId: number) => {
    if (!confirm('Voulez-vous vraiment annuler cet examen ?')) return;
    try {
      await seanceCodeService.annulerExamen(contratId);
      toast.success('Examen annulé avec succès');
      fetchData(); // Refresh global list
    } catch (error) {
      toast.error('Erreur lors de l\'annulation');
    }
  };

  const handleModifierExamenClick = (ex: any) => {
    setEditingExam(ex);
    setShowEditModal(true);
  };

  const handleUpdateExamen = async () => {
    if (!editingExam || !editingExam.dateExamen || !editingExam.heureExamen) return;
    try {
      await seanceCodeService.modifierExamen({
        contratId: editingExam.contratId,
        dateExamen: editingExam.dateExamen,
        heureExamen: editingExam.heureExamen
      });
      toast.success('Examen mis à jour avec succès');
      setShowEditModal(false);
      fetchData();
    } catch (error) {
      toast.error('Erreur lors de la modification');
    }
  };

  const handleHistoryEleveSelection = async (eleveId: number) => {
    setHistoryEleveId(eleveId);
    setHistoryContratId(null);
    setFullExamHistory([]);
    if (!eleveId) {
      setHistoryContrats([]);
      return;
    }
    try {
      const data = await seanceCodeService.getContratsByEleve(eleveId);
      setHistoryContrats(data);
    } catch (e) { console.error(e); }
  };

  const fetchFullHistory = async (contratId: number) => {
    setHistoryContratId(contratId);
    if (!contratId) {
      setFullExamHistory([]);
      return;
    }
    try {
      setLoadingHistory(true);
      const data = await seanceCodeService.getHistoriqueExamens(contratId);
      setFullExamHistory(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSavePresences = async () => {
    if (!selectedSeanceId) return;
    try {
      // Map the boolean presences to the expected format
      const presenceData: Record<number, boolean> = {};
      Object.entries(presences).forEach(([id, isPresent]) => {
        presenceData[parseInt(id)] = isPresent;
      });

      await seanceCodeService.enregistrerPresences({
        seanceId: selectedSeanceId,
        presences: presenceData
      });
      toast.success('Présences enregistrées avec succès !');
    } catch (error: any) {
      console.error('Erreur enregistrement présences:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de l\'enregistrement des présences');
    }
  };

  const handleCancelSeance = async (eventId: string) => {
    // ID format is "code-123"
    const id = parseInt(eventId.split('-')[1]);
    try {
      await seanceCodeService.annuler(id);
      toast.success('Séance annulée avec succès');
      fetchData(); // Refresh planning
    } catch (error) {
      console.error('Erreur annulation:', error);
      toast.error('Erreur lors de l\'annulation');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        title="Espace Formateur Code" 
        userName={user?.nomComplet || 'Formateur'} 
        role="Formateur Code de la Route" 
        tabs={tabs}
        activeTab={activeTab}
        onTabSelect={(id) => setActiveTab(id as TabType)}
      />

      {/* Navigation par onglets */}
      <div className="bg-white border-b hidden md:block">
        <div className="container mx-auto px-6">
          <div className="flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const hasSubSections = tab.id === 'exams';

              return (
                <div
                  key={tab.id}
                  className="relative group"
                  onMouseEnter={() => hasSubSections && setShowExamDropdown(true)}
                  onMouseLeave={() => hasSubSections && setShowExamDropdown(false)}
                >
                  <button
                    onClick={() => {
                      setActiveTab(tab.id as TabType);
                      if (hasSubSections) {
                        // Keep current sub-section or default to first
                      }
                    }}
                    className={`flex items-center gap-2 px-6 py-4 font-medium transition ${activeTab === tab.id
                      ? 'text-orange-600 border-b-2 border-orange-600'
                      : 'text-gray-600 hover:text-gray-900'
                      }`}
                  >
                    <Icon className="w-5 h-5" />
                    {tab.label}
                  </button>

                  {hasSubSections && showExamDropdown && (
                    <div className="absolute top-full left-0 w-72 bg-white shadow-2xl rounded-b-2xl border-t-2 border-orange-500 py-3 z-50 animate-in slide-in-from-top-1 duration-200">
                      {(tab as any).subSections.map((sub: any) => (
                        <button
                          key={sub.id}
                          onClick={() => {
                            setActiveTab('exams');
                            setActiveExamSection(sub.id as any);
                            setShowExamDropdown(false);
                          }}
                          className={`w-full flex items-center gap-3 px-6 py-3 text-left hover:bg-orange-50 transition ${activeExamSection === sub.id && activeTab === 'exams' ? 'text-orange-600 bg-orange-50/50' : 'text-gray-600'
                            }`}
                        >
                          <sub.icon className="w-4 h-4 opacity-70" />
                          <span className="text-sm font-bold">{sub.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Planning Cours */}
        {activeTab === 'planning' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Planning des Cours de Code</h2>
              <button
                onClick={() => setShowCreateSeanceModal(true)}
                className="bg-orange-600 text-white px-6 py-2 rounded-xl hover:bg-orange-700 transition-all font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-orange-100"
              >
                <Plus className="w-4 h-4" /> Ajouter Séance
              </button>
            </div>
            {/* Liste des cours (Calendrier) */}
            <div className="mb-8">
              <div className="hidden md:block">
                <WeeklySchedule
                  events={planningEvents}
                  currentWeek="Semaine actuelle"
                  onCancelEvent={handleCancelSeance}
                />
              </div>
              <div className="md:hidden">
                <MobileWeeklySchedule
                  fetchEvents={async (ws) => planningService.getFormateurPlanning(ws)}
                  onCancelEvent={handleCancelSeance}
                  refreshTrigger={planningEvents.length}
                />
              </div>
            </div>

            {/* Modal pour créer une nouvelle séance */}
            {showCreateSeanceModal && (
              <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setShowCreateSeanceModal(false)} />
                <div className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                  <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-orange-600 rounded-2xl shadow-lg shadow-orange-100">
                        <Plus className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Nouvelle Séance</h3>
                        <p className="text-sm text-gray-500">Planifier un cours de code</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowCreateSeanceModal(false)}
                      className="p-2 hover:bg-white rounded-xl transition-colors text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="p-8 space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Date du cours</label>
                      <input
                        type="date"
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-600 transition-all font-medium text-gray-900 shadow-inner"
                        value={newSeance.date}
                        onChange={(e) => setNewSeance({ ...newSeance, date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Heure de début</label>
                      <input
                        type="time"
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-600 transition-all font-medium text-gray-900 shadow-inner"
                        value={newSeance.heure}
                        onChange={(e) => setNewSeance({ ...newSeance, heure: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Capacité maximale</label>
                      <input
                        type="number"
                        min="1"
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-600 transition-all font-medium text-gray-900 shadow-inner"
                        value={newSeance.capaciteMax}
                        onChange={(e) => setNewSeance({ ...newSeance, capaciteMax: parseInt(e.target.value) || 15 })}
                      />
                    </div>
                    <div className="bg-orange-50/50 p-4 rounded-2xl border border-orange-100/50">
                      <div className="flex gap-3">
                        <Clock className="w-5 h-5 text-orange-600 shrink-0" />
                        <p className="text-sm text-orange-800 leading-relaxed font-medium">
                          La durée de la séance est configurée automatiquement selon les règles de l'auto-école.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-8 bg-gray-50/50 border-t border-gray-50 flex gap-3">
                    <button
                      onClick={handleCreateSeance}
                      disabled={!newSeance.date || !newSeance.heure}
                      className="flex-1 py-4 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all active:scale-[0.98] shadow-lg shadow-orange-100 uppercase tracking-wider disabled:opacity-50 disabled:shadow-none"
                    >
                      Confirmer la séance
                    </button>
                    <button
                      onClick={() => setShowCreateSeanceModal(false)}
                      className="px-6 py-4 bg-white text-gray-600 rounded-2xl font-bold text-sm hover:bg-gray-100 transition-all border border-gray-100"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Liste Présence */}
        {activeTab === 'presence' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Liste de Présence</h2>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Sélectionner le cours (Date & Heure)</label>
                <select
                  value={selectedSeanceId || ''}
                  onChange={(e) => setSelectedSeanceId(e.target.value ? parseInt(e.target.value) : null)}
                  className="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent"
                >
                  <option value="">Choisir une séance...</option>
                  {seances.map((seance) => (
                    <option key={seance.id} value={seance.id}>
                      {new Date(seance.dateDebut).toLocaleDateString()} {new Date(seance.dateDebut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </option>
                  ))}
                </select>
              </div>

              {inscritsLoading ? (
                <div className="p-8 text-center text-gray-500">Chargement des élèves...</div>
              ) : inscrits.length > 0 ? (
                <div className="space-y-3">
                  {inscrits.map((inscription) => {
                    const eleveData = inscription.eleve || inscription; // Fallback support
                    return (
                      <div
                        key={eleveData.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-semibold">
                            {eleveData.prenom?.charAt(0) || '?'}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {eleveData.prenom} {eleveData.nom}
                            </p>
                            <p className="text-sm text-gray-600">{eleveData.telephone}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => togglePresence(eleveData.id.toString())}
                          className={`px-6 py-2 rounded-lg font-medium transition ${presences[eleveData.id.toString()]
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                          {presences[eleveData.id.toString()] ? 'Présent' : 'Absent'}
                        </button>
                      </div>
                    )
                  })}
                </div>
              ) : selectedSeanceId ? (
                <div className="p-8 text-center text-gray-500 italic">Aucun élève inscrit à cette séance.</div>
              ) : (
                <div className="p-8 text-center text-gray-500 italic">Veuillez sélectionner une séance pour voir la liste d'appel.</div>
              )}

              <div className="mt-6 flex flex-col gap-4">
                {selectedSeanceId && seances.find(s => s.id === selectedSeanceId) && new Date(seances.find(s => s.id === selectedSeanceId)!.dateDebut) > new Date() ? (
                  <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-r-lg">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-orange-600" />
                      <p className="text-sm text-orange-700">
                        Cette séance est planifiée dans le futur. Le marquage des présences sera possible une fois la séance commencée.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-4">
                    <button
                      onClick={handleSavePresences}
                      disabled={!selectedSeanceId || inscrits.length === 0}
                      className="bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition font-medium disabled:opacity-50"
                    >
                      Enregistrer Présences
                    </button>
                    <button 
                      onClick={() => setSelectedSeanceId(null)}
                      className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition font-medium"
                    >
                      Annuler
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Suivi des Contrats Élèves */}
        {activeTab === 'mes-eleves' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Suivi des Contrats Élèves</h2>
                  <p className="text-sm text-gray-500 mt-1">Liste des élèves sous votre supervision pour le code</p>
                </div>
                <div className="bg-orange-50 px-4 py-2 rounded-xl border border-orange-100">
                  <span className="text-orange-700 font-bold">{mesContrats.length}</span>
                  <span className="text-orange-600 text-sm ml-2 font-medium">Contrats actifs</span>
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
                      <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Séances Code</th>
                      <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {mesContrats.length > 0 ? (
                      mesContrats.map((contrat) => (
                        <tr key={contrat.id} className="hover:bg-orange-50/30 transition group">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-700 font-bold text-sm border border-orange-200">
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
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-50 text-orange-700 rounded-lg text-xs font-bold border border-orange-100">
                              {contrat.permisLibelle}
                            </span>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center font-black text-gray-900">
                                {contrat.nbSeancesCode}
                              </div>
                              <div className="flex-1 h-1.5 bg-gray-100 rounded-full max-w-[60px] overflow-hidden">
                                <div
                                  className="h-full bg-orange-500 rounded-full"
                                  style={{ width: `${Math.min((contrat.nbSeancesCode / 20) * 100, 100)}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${contrat.statut.includes('REUSSI') ? 'bg-green-50 text-green-700 border-green-200' :
                                contrat.statut === 'ACTIF' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                  'bg-gray-50 text-gray-500 border-gray-200'
                              }`}>
                              {contrat.statut}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-8 py-12 text-center text-gray-400 italic">
                          <div className="flex flex-col items-center gap-2">
                            <Users className="w-8 h-8 text-gray-200" />
                            <p>Aucun contrat ne vous est encore affecté pour le code.</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden p-4 space-y-4">
                {mesContrats.map((contrat) => (
                  <div key={contrat.id} className="bg-gray-50 rounded-2xl p-4 border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-700 font-bold text-sm">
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
                        <p className="text-xs font-bold text-orange-600">{contrat.permisLibelle}</p>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-gray-100">
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Séances</p>
                        <p className="text-xs font-bold text-gray-900">{contrat.nbSeancesCode} effectuées</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-2 text-gray-600">
                        <span>📞 {contrat.eleveTelephone || 'N/A'}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${contrat.statut.includes('REUSSI') ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                        {contrat.statut}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Section Examens - Design Polonais & Minimaliste */}
        {/* Section Examens - Design Polonais & Minimaliste */}
        {activeTab === 'exams' && (
          <div className="space-y-10 animate-in fade-in duration-700 max-w-5xl mx-auto">

            {/* NOUVELLE SECTION: Liste Globale des Examens Planifiés */}
            {activeExamSection === 'global' && (
              <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden animate-in fade-in duration-500">
                <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-orange-500 rounded-2xl shadow-lg shadow-orange-100">
                      <Clock className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Tous les Examens Planifiés</h3>
                      <p className="text-sm text-gray-500">Vue d'ensemble de vos élèves pour les prochains jours</p>
                    </div>
                  </div>
                  <div className="px-4 py-1.5 bg-orange-50 text-orange-700 rounded-full text-xs font-bold uppercase tracking-widest border border-orange-100">
                    {mesExamensPlanifies.length} en attente
                  </div>
                </div>

                <div className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50/50">
                          <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Élève</th>
                          <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Date & Heure</th>
                          <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Centre d'Examen</th>
                          <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {mesExamensPlanifies.length > 0 ? mesExamensPlanifies.map((ex, idx) => (
                          <tr key={idx} className="hover:bg-gray-50/50 transition-all group">
                            <td className="px-8 py-6">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 font-bold group-hover:scale-110 transition-transform">
                                  {ex.eleveNom?.charAt(0)}
                                </div>
                                <p className="font-bold text-gray-900">{ex.eleveNom}</p>
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <p className="font-bold text-gray-700">
                                {new Date(ex.dateExamen).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                              </p>
                              <p className="text-xs text-gray-400 font-bold uppercase mt-1">
                                {new Date(ex.dateExamen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </td>
                            <td className="px-8 py-6">
                              <div className="flex items-center gap-2 text-gray-600">
                                <BookOpen className="w-4 h-4 opacity-40" />
                                <span className="font-medium text-sm">{ex.centreExamen}</span>
                              </div>
                            </td>
                            <td className="px-8 py-6 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleModifierExamenClick(ex)}
                                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                                  title="Modifier la date"
                                >
                                  <Calendar className="w-4 h-4" />
                                </button>
                                {new Date(ex.dateExamen) > new Date() && (
                                  <button
                                    onClick={() => handleAnnulerExamen(ex.contratId)}
                                    className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                                    title="Annuler l'examen"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        )) : (
                          <tr>
                            <td colSpan={4} className="px-8 py-12 text-center text-gray-400 italic font-medium">
                              Aucun examen n'est planifié pour le moment.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}


            {/* Section 1: Planification */}
            {activeExamSection === 'planifier' && (
              <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden animate-in fade-in duration-500">
                <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-orange-500 rounded-2xl shadow-lg shadow-orange-100">
                      <Calendar className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Planifier un Examen</h3>
                      <p className="text-sm text-gray-500">Programmer une nouvelle date de passage au code</p>
                    </div>
                  </div>
                </div>

                <div className="p-10">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">1. Choisir l'Élève</label>
                      <select
                        value={examState.eleveId || ''}
                        onChange={(e) => handleEleveSelection(parseInt(e.target.value), 'creation')}
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all font-medium text-gray-900 shadow-inner"
                      >
                        <option value="">Sélectionner un élève...</option>
                        {mesEleves.map((e: any) => (
                          <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">2. Contrat Associé</label>
                      <select
                        value={examState.contratId || ''}
                        disabled={creationContrats.length === 0}
                        onChange={(e) => {
                          const cid = parseInt(e.target.value);
                          setExamState({ ...examState, contratId: cid });
                          if (cid) fetchLastExam(cid, 'creation');
                        }}
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all font-medium text-gray-900 shadow-inner disabled:opacity-40"
                      >
                        <option value="">Sélectionner le contrat...</option>
                        {creationContrats.map(c => (
                          <option key={c.id} value={c.id}>{c.numeroContrat} — {c.permisLibelle}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">3. Date</label>
                        <input
                          type="date"
                          value={examState.dateExamen}
                          onChange={(e) => setExamState({ ...examState, dateExamen: e.target.value })}
                          className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all font-medium text-gray-900 shadow-inner"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">4. Heure</label>
                        <input
                          type="time"
                          value={examState.heureExamen}
                          onChange={(e) => setExamState({ ...examState, heureExamen: e.target.value })}
                          className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all font-medium text-gray-900 shadow-inner"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex justify-end">
                    {lastExam && lastExam.statut === 'REUSSI' ? (
                      <div className="px-6 py-3 bg-green-100 text-green-700 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2">
                        <Check className="w-4 h-4" /> Code Déjà Obtenu
                      </div>
                    ) : (
                      <button
                        onClick={async () => {
                          if (!examState.contratId || !examState.dateExamen || !examState.heureExamen) return toast.warning('Saisie incomplète');
                          try {
                            await seanceCodeService.creerExamen({ 
                              contratId: examState.contratId, 
                              dateExamen: examState.dateExamen,
                              heureExamen: examState.heureExamen,
                              centreExamen: examState.centreExamen
                            });
                            toast.success('Succès ! Examen planifié.');
                            setExamState({ ...examState, dateExamen: '', heureExamen: '10:00' });
                            fetchData();
                            setLastExam(null);
                          } catch (e: any) { 
                            toast.error(e.response?.data?.message || 'Erreur lors de la planification'); 
                          }
                        }}
                        className="px-6 py-3 bg-orange-600 text-white rounded-xl font-bold text-xs hover:bg-orange-700 transition-all active:scale-[0.98] shadow-lg shadow-orange-100 uppercase tracking-wider"
                      >
                        Planifier
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}


            {/* Section 2: Saisie des Résultats */}
            {activeExamSection === 'resultats' && (
              <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden animate-in fade-in duration-500">
                <div className="p-8 border-b border-gray-50 flex items-center gap-4 bg-gray-50/30">
                  <div className="p-3 bg-gray-900 rounded-2xl shadow-lg shadow-gray-200">
                    <FileCheck className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Saisie des Résultats</h3>
                    <p className="text-sm text-gray-500">Enregistrer les notes et résultats des examens passés</p>
                  </div>
                </div>

                <div className="p-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Choisir l'Élève</label>
                      <select
                        value={examResultState.eleveId || ''}
                        onChange={(e) => handleEleveSelection(parseInt(e.target.value), 'resultat')}
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-gray-500 transition-all font-medium text-gray-900 shadow-inner"
                      >
                        <option value="">Sélectionner un élève...</option>
                        {mesEleves.map((e: any) => (
                          <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Contrat Concerné</label>
                      <select
                        value={examResultState.contratId || ''}
                        disabled={resultatContrats.length === 0}
                        onChange={(e) => {
                          const cid = parseInt(e.target.value);
                          setExamResultState({ ...examResultState, contratId: cid });
                          if (cid) fetchLastExam(cid, 'resultat');
                        }}
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-gray-500 transition-all font-medium text-gray-900 shadow-inner disabled:opacity-40"
                      >
                        <option value="">Sélectionner le contrat...</option>
                        {resultatContrats.map(c => (
                          <option key={c.id} value={c.id}>{c.numeroContrat} — {c.permisLibelle}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {lastExamResultat && lastExamResultat.statut === 'PLANIFIE' && (
                    <div className="mt-10 p-10 bg-gray-50 rounded-[2.5rem] border border-gray-100 animate-in zoom-in-95 duration-500">
                      <div className="flex flex-col md:flex-row items-center gap-10">
                        <div className="flex-1 space-y-6">
                          <div>
                            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">Résultat Final</h4>
                            <div className="flex gap-4">
                              <button
                                onClick={() => setExamResultState({ ...examResultState, resultat: 'REUSSI' })}
                                className={`flex-1 py-4 rounded-2xl font-bold transition-all border-2 ${examResultState.resultat === 'REUSSI'
                                  ? 'bg-green-500 border-green-500 text-white shadow-lg shadow-green-100 scale-[1.02]'
                                  : 'bg-white border-gray-100 text-gray-400 hover:border-green-200 hover:text-green-600'
                                  }`}
                              >
                                RÉUSSI
                              </button>
                              <button
                                onClick={() => setExamResultState({ ...examResultState, resultat: 'ECHOUE' })}
                                className={`flex-1 py-4 rounded-2xl font-bold transition-all border-2 ${examResultState.resultat === 'ECHOUE'
                                  ? 'bg-red-500 border-red-500 text-white shadow-lg shadow-red-100 scale-[1.02]'
                                  : 'bg-white border-gray-100 text-gray-400 hover:border-red-200 hover:text-red-600'
                                  }`}
                              >
                                ÉCHOUÉ
                              </button>
                            </div>
                          </div>

                          <button
                            onClick={async () => {
                              if (!examResultState.contratId || !examResultState.resultat) return toast.warning('Sélectionnez un résultat');
                              try {
                                await seanceCodeService.enregistrerResultat({ contratId: examResultState.contratId, resultat: examResultState.resultat });
                                toast.success('Résultat enregistré avec succès');
                                setExamResultState({ eleveId: 0, contratId: 0, resultat: '' });
                                setLastExamResultat(null);
                                fetchData();
                              } catch (e: any) { 
                                toast.error(e.response?.data?.message || 'Erreur lors de l\'enregistrement'); 
                              }
                            }}
                            className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition-all shadow-xl shadow-gray-200 active:scale-[0.98]"
                          >
                            Enregistrer le Résultat
                          </button>
                        </div>

                        <div className="w-full md:w-64 p-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Infos Examen</p>
                          <div className="space-y-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                <Calendar className="w-4 h-4" />
                              </div>
                              <span className="text-sm font-bold text-gray-700">{new Date(lastExamResultat.dateExamen).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                                <BookOpen className="w-4 h-4" />
                              </div>
                              <span className="text-sm font-bold text-gray-700">{lastExamResultat.centreExamen}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}


            {/* Section 3: Historique Complet */}
            {activeExamSection === 'historique' && (
              <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden animate-in fade-in duration-500">
                <div className="p-8 border-b border-gray-50 flex items-center gap-4 bg-gray-50/30">
                  <div className="p-3 bg-blue-500 rounded-2xl shadow-lg shadow-blue-100">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Historique Complet</h3>
                    <p className="text-sm text-gray-500">Consulter tous les examens passés d'un contrat spécifique</p>
                  </div>
                </div>

                <div className="p-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Choisir l'Élève</label>
                      <select
                        value={historyEleveId || ''}
                        onChange={(e) => handleHistoryEleveSelection(parseInt(e.target.value))}
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-medium text-gray-900 shadow-inner"
                      >
                        <option value="">Sélectionner un élève...</option>
                        {mesEleves.map((e: any) => (
                          <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Contrat</label>
                      <select
                        value={historyContratId || ''}
                        disabled={historyContrats.length === 0}
                        onChange={(e) => fetchFullHistory(parseInt(e.target.value))}
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-medium text-gray-900 shadow-inner disabled:opacity-40"
                      >
                        <option value="">Sélectionner le contrat...</option>
                        {historyContrats.map(c => (
                          <option key={c.id} value={c.id}>{c.numeroContrat} — {c.permisLibelle}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {loadingHistory ? (
                    <div className="flex justify-center py-12">
                      <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : fullExamHistory.length > 0 ? (
                    <div className="bg-gray-50/50 rounded-3xl border border-gray-100 overflow-hidden animate-in fade-in duration-500">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-gray-100/50">
                            <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Date & Heure</th>
                            <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Centre</th>
                            <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Résultat</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {fullExamHistory.map((ex, idx) => (
                            <tr key={idx} className="hover:bg-white transition-colors">
                              <td className="px-8 py-6 font-medium text-gray-700">
                                <span className="font-bold">{new Date(ex.dateExamen).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                                <span className="block text-xs text-gray-400 font-bold mt-1">
                                  {new Date(ex.dateExamen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </td>
                              <td className="px-8 py-6 text-sm text-gray-500 font-medium">{ex.centreExamen}</td>
                              <td className="px-8 py-6">
                                <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${ex.statut === 'REUSSI' ? 'bg-green-100 text-green-700 border border-green-200' :
                                    ex.statut === 'ECHOUE' ? 'bg-red-100 text-red-700 border border-red-200' :
                                      ex.statut === 'PLANIFIE' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                                        'bg-gray-100 text-gray-600 border border-gray-200'
                                  }`}>
                                  {ex.statut}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : historyContratId ? (
                    <div className="text-center py-12 text-gray-400 italic bg-gray-50 rounded-3xl border border-gray-100">
                      Aucun historique d'examen pour ce contrat.
                    </div>
                  ) : null}
                </div>
              </div>
            )}

          </div>
        )}
        {/* Modal Détails Élève */}
        {showEleveModal && selectedEleve && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-300">
              <div className="bg-gradient-to-br from-orange-600 to-orange-500 p-8 text-white relative">
                <button
                  onClick={() => setShowEleveModal(false)}
                  className="absolute top-6 right-6 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex flex-col items-center">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-orange-600 text-3xl font-black shadow-xl mb-4 border-4 border-white/20">
                    {selectedEleve.prenom.charAt(0)}
                  </div>
                  <h2 className="text-2xl font-black">{selectedEleve.prenom} {selectedEleve.nom}</h2>
                </div>
              </div>

              <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase mb-1">Téléphone</p>
                    <p className="text-gray-900 font-semibold">{selectedEleve.telephone}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase mb-1">E-mail</p>
                    <p className="text-gray-900 font-semibold truncate">{selectedEleve.email || '—'}</p>
                  </div>
                </div>

                <div className="p-6 bg-orange-50/50 rounded-2xl border border-orange-100">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-gray-900">Statut de Formation</h4>
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">En cours</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-orange-500 h-full w-2/3" />
                  </div>
                  <p className="text-xs text-gray-500 mt-2 font-medium">Progression globale estimée : 65%</p>
                </div>

                <button
                  onClick={() => setShowEleveModal(false)}
                  className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition shadow-xl shadow-gray-200"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Modification d'Examen */}
        {showEditModal && editingExam && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-300">
              <div className="p-8 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-100">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Modifier l'Examen</h3>
                    <p className="text-sm text-gray-500">{editingExam.eleveNom}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="p-2 hover:bg-gray-200 rounded-xl transition-colors text-gray-400"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-10 space-y-8">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Date</label>
                    <input
                      type="date"
                      value={editingExam.dateExamen}
                      onChange={(e) => setEditingExam({ ...editingExam, dateExamen: e.target.value })}
                      className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-bold text-gray-900 shadow-inner"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Heure</label>
                    <input
                      type="time"
                      value={editingExam.heureExamen}
                      onChange={(e) => setEditingExam({ ...editingExam, heureExamen: e.target.value })}
                      className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-bold text-gray-900 shadow-inner"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button
                    onClick={() => setShowEditModal(false)}
                    className="flex-1 px-6 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleUpdateExamen}
                    className="flex-[2] px-6 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-[0.98]"
                  >
                    Mettre à jour
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}