import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { seanceCodeService, SeanceCodeResponse } from '../../services/seanceCodeService';
import { planningService, PlanningEvent } from '../../services/planningService';
import { contratService, ContratDTO } from '../../services/contratService';

export type TabType = 'planning' | 'seances' | 'presence' | 'exams' | 'mes-eleves';
export type ExamSectionType = 'global' | 'planifier' | 'resultats' | 'historique';

export function useFormateurDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('planning');
  const [loading, setLoading] = useState(true);
  
  const [seances, setSeances] = useState<SeanceCodeResponse[]>([]);
  const [planningEvents, setPlanningEvents] = useState<PlanningEvent[]>([]);
  const [mesContrats, setMesContrats] = useState<ContratDTO[]>([]);
  const [mesExamensPlanifies, setMesExamensPlanifies] = useState<any[]>([]);
  
  const [presences, setPresences] = useState<{ [key: string]: boolean }>({});
  const [selectedSeanceId, setSelectedSeanceId] = useState<number | null>(null);
  const [inscrits, setInscrits] = useState<any[]>([]);
  const [inscritsLoading, setInscritsLoading] = useState(false);

  const [activeExamSection, setActiveExamSection] = useState<ExamSectionType>('global');
  const [showExamDropdown, setShowExamDropdown] = useState(false);

  // Modals visibility
  const [showCreateSeanceModal, setShowCreateSeanceModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingExam, setEditingExam] = useState<any | null>(null);
  const [showEleveModal, setShowEleveModal] = useState(false);
  const [selectedEleve, setSelectedEleve] = useState<any | null>(null);

  // History Section State
  const [historyEleveId, setHistoryEleveId] = useState<number | null>(null);
  const [historyContratId, setHistoryContratId] = useState<number | null>(null);
  const [historyContrats, setHistoryContrats] = useState<any[]>([]);
  const [fullExamHistory, setFullExamHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Forms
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

  // Derived unique students for dropdowns
  const mesEleves = Array.from(new Map(mesContrats.map(c => [c.eleveId, {
    id: c.eleveId,
    prenom: c.eleveNom.split(' ')[0],
    nom: c.eleveNom.split(' ').slice(1).join(' ')
  }])).values());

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

        const initialPresences: Record<string, boolean> = {};
        data.forEach((inscription: any) => {
          if (inscription.eleve) {
            initialPresences[inscription.eleve.id.toString()] = inscription.statutPresence === 'PRESENT';
          } else {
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

  const handleEleveSelection = async (eleveId: number, type: 'creation' | 'resultat') => {
    if (!eleveId) return;

    // 1. Mettre à jour l'élève immédiatement pour que l'UI réagisse
    if (type === 'creation') {
      setExamState(prev => ({ ...prev, eleveId, contratId: 0 }));
    } else {
      setExamResultState(prev => ({ ...prev, eleveId, contratId: 0 }));
    }

    try {
      // 2. Charger les contrats en arrière-plan
      const contrats = await seanceCodeService.getContratsByEleve(eleveId);
      const filtered = contrats.filter(c => c.formateurCodeId === user?.userId || !c.formateurCodeId);

      if (type === 'creation') {
        const selectedContratId = filtered[0]?.id || 0;
        setExamState(prev => ({ ...prev, eleveId, contratId: selectedContratId }));
        setCreationContrats(filtered);
        if (selectedContratId) fetchLastExam(selectedContratId, 'creation');
      } else {
        const selectedContratId = filtered[0]?.id || 0;
        setExamResultState(prev => ({ ...prev, eleveId, contratId: selectedContratId }));
        setResultatContrats(filtered);
        if (selectedContratId) fetchLastExam(selectedContratId, 'resultat');
      }
    } catch (error) {
      console.error('Erreur chargement contrats:', error);
      toast.error('Impossible de charger les contrats de cet élève');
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
      fetchData();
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
    const id = parseInt(eventId.split('-')[1]);
    try {
      await seanceCodeService.annuler(id);
      toast.success('Séance annulée avec succès');
      fetchData();
    } catch (error) {
      console.error('Erreur annulation:', error);
      toast.error('Erreur lors de l\'annulation');
    }
  };

  const handlePlanifyExam = async () => {
    if (!examState.contratId || !examState.dateExamen || !examState.heureExamen) {
      toast.warning('Saisie incomplète');
      return;
    }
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
  };

  const handleSaveResult = async () => {
    if (!examResultState.contratId || !examResultState.resultat) {
      toast.warning('Sélectionnez un résultat');
      return;
    }
    try {
      await seanceCodeService.enregistrerResultat({ 
        contratId: examResultState.contratId, 
        resultat: examResultState.resultat 
      });
      toast.success('Résultat enregistré avec succès');
      setExamResultState({ eleveId: 0, contratId: 0, resultat: '' });
      setLastExamResultat(null);
      fetchData();
    } catch (e: any) { 
      toast.error(e.response?.data?.message || 'Erreur lors de l\'enregistrement'); 
    }
  };

  return {
    user,
    activeTab, setActiveTab,
    loading,
    seances,
    planningEvents,
    mesContrats,
    mesEleves,
    mesExamensPlanifies,
    
    // Presence
    presences, togglePresence,
    selectedSeanceId, setSelectedSeanceId,
    inscrits, inscritsLoading,
    handleSavePresences,

    // Exams Section
    activeExamSection, setActiveExamSection,
    showExamDropdown, setShowExamDropdown,
    
    // Modals
    showCreateSeanceModal, setShowCreateSeanceModal,
    showEditModal, setShowEditModal,
    editingExam, setEditingExam,
    showEleveModal, setShowEleveModal,
    selectedEleve, setSelectedEleve,

    // History
    historyEleveId, setHistoryEleveId,
    historyContratId, setHistoryContratId,
    historyContrats,
    fullExamHistory,
    loadingHistory,
    handleHistoryEleveSelection,
    fetchFullHistory,

    // Forms & Logic
    newSeance, setNewSeance,
    handleCreateSeance,
    examState, setExamState,
    handleEleveSelection,
    examResultState, setExamResultState,
    creationContrats,
    resultatContrats,
    lastExam, setLastExam,
    lastExamResultat, setLastExamResultat,
    examHistory,
    loadingExam,
    handlePlanifyExam,
    handleSaveResult,
    handleAnnulerExamen,
    handleModifierExamenClick,
    handleUpdateExamen,
    handleCancelSeance,
    fetchData
  };
}
