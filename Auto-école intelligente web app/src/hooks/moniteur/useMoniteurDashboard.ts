import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { eleveService, EleveDTO } from '../../services/eleveService';
import { contratService, ContratDTO } from '../../services/contratService';
import { demandeSeanceService, DemandeSeanceDTO } from '../../services/demandeSeanceService';
import { planningService, PlanningEvent } from '../../services/planningService';
import { vehiculeService, VehiculeDTO } from '../../services/vehiculeService';
import { examenConduiteService, ExamenResponse } from '../../services/examenConduiteService';
import { seanceConduiteService } from '../../services/seanceConduiteService';

export type TabType = 'planning' | 'demandes' | 'eleves' | 'seances' | 'vehicule' | 'exams';
export type ExamTabType = 'liste' | 'planifier' | 'resultats';

export function useMoniteurDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('planning');
  const [loading, setLoading] = useState(true);
  
  // States from MoniteurDashboard
  const [mesEleves, setMesEleves] = useState<EleveDTO[]>([]);
  const [mesContrats, setMesContrats] = useState<ContratDTO[]>([]);
  const [mesSeances, setMesSeances] = useState<any[]>([]);
  const [demandesEnAttente, setDemandesEnAttente] = useState<DemandeSeanceDTO[]>([]);
  const [monVehicule, setMonVehicule] = useState<VehiculeDTO | null>(null);
  const [planningEvents, setPlanningEvents] = useState<PlanningEvent[]>([]);
  
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Modals visibility
  const [showRefusalModal, setShowRefusalModal] = useState(false);
  const [refusalTargetId, setRefusalTargetId] = useState<number | null>(null);
  const [refusalReason, setRefusalReason] = useState('');

  const [showCancelSeanceModal, setShowCancelSeanceModal] = useState(false);
  const [cancelSeanceTargetId, setCancelSeanceTargetId] = useState<number | null>(null);
  const [cancelSeanceReason, setCancelSeanceReason] = useState('');

  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedDemande, setSelectedDemande] = useState<DemandeSeanceDTO | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editLieu, setEditLieu] = useState('');
  const [editCommentaire, setEditCommentaire] = useState('');

  const [showPresenceModal, setShowPresenceModal] = useState(false);
  const [selectedSeance, setSelectedSeance] = useState<any>(null);

  const [showAddSeanceModal, setShowAddSeanceModal] = useState(false);
  const [newSeance, setNewSeance] = useState({ contratId: '', date: '', heure: '', remarques: '', lieuRendezVous: '' });

  const [showEditExamModal, setShowEditExamModal] = useState(false);
  const [examToEdit, setExamToEdit] = useState<ExamenResponse | null>(null);

  const [plannedExams, setPlannedExams] = useState<ExamenResponse[]>([]);
  const [examHistory, setExamHistory] = useState<ExamenResponse[]>([]);
  const [selectedHistoryContrat, setSelectedHistoryContrat] = useState<number>(0);
  const [activeExamTab, setActiveExamTab] = useState<ExamTabType>('liste');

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

  useEffect(() => {
    loadData();
  }, []);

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
    setShowPresenceModal(false);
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

  const handleCancelSessions = async (selectedIds: number[]) => {
    if (selectedIds.length === 0) return;
    setCancelLoading(true);
    try {
      for (const id of selectedIds) {
        await seanceConduiteService.annulerSeance(id, `Véhicule hors service: ${vehiculeStatusForm.commentaire}`);
      }
      toast.success("Les séances sélectionnées ont été annulées.");
      setShowCancelModal(false);
      loadData();
    } catch (err: any) {
      toast.error("Erreur lors de l'annulation de certaines séances");
    } finally {
      setCancelLoading(false);
    }
  };

  return {
    user,
    activeTab, setActiveTab,
    loading,
    mesEleves,
    mesContrats,
    mesSeances,
    demandesEnAttente,
    monVehicule,
    planningEvents,
    refreshTrigger,
    
    // Refusal
    showRefusalModal, setShowRefusalModal,
    refusalReason, setRefusalReason,
    confirmRefusal,

    // Cancel Seance
    showCancelSeanceModal, setShowCancelSeanceModal,
    cancelSeanceReason, setCancelSeanceReason,
    confirmSeanceCancellation,

    // Edit Demande
    showEditModal, setShowEditModal,
    selectedDemande,
    editDate, setEditDate,
    editTime, setEditTime,
    editLieu, setEditLieu,
    editCommentaire, setEditCommentaire,
    handleSaveModification,

    // Presence
    showPresenceModal, setShowPresenceModal,
    selectedSeance, setSelectedSeance,
    handleMarquerPresence,
    handleAnnulerSeance,

    // Add Seance
    showAddSeanceModal, setShowAddSeanceModal,
    newSeance, setNewSeance,
    handleAddSeance,

    // Exams
    activeExamTab, setActiveExamTab,
    plannedExams,
    examHistory,
    selectedHistoryContrat, setSelectedHistoryContrat,
    examForm, setExamForm,
    handlePlanifyExam,
    handleCancelExam,
    resultForm, setResultForm,
    handleSaveResult,
    showEditExamModal, setShowEditExamModal,
    examToEdit, setExamToEdit,
    handleUpdateExam,
    loadHistory,

    // Vehicule
    vehiculeStatusForm, setVehiculeStatusForm,
    handleUpdateVehiculeStatus,
    upcomingSessions,
    showCancelModal, setShowCancelModal,
    cancelLoading,
    handleCancelSessions,
    
    // General actions
    loadData,
    handleApprouver,
    handleRefuser,
    handleModifier,
    modalError, setModalError
  };
}
