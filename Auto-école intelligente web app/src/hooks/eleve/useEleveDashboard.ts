import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { eleveService, EleveDTO } from '../../services/eleveService';
import { contratService, ContratDTO } from '../../services/contratService';
import { demandeSeanceService, DemandeSeanceDTO } from '../../services/demandeSeanceService';
import { seanceCodeService, SeanceCodeResponse } from '../../services/seanceCodeService';
import { documentService, DocumentResponse } from '../../services/documentService';
import { paiementService } from '../../services/paiementService';
import { depenseService, DepenseDTO } from '../../services/depenseService';
import { PaiementDTO } from '../../services/paiementService';
import { planningService } from '../../services/planningService';

export type TabType = 'mon-planning' | 'demander-seance' | 'seances-code' | 'mes-documents' | 'mon-releve';

export function useEleveDashboard() {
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

  // Request modal state
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestDate, setRequestDate] = useState('');
  const [requestTime, setRequestTime] = useState('');
  const [requestComment, setRequestComment] = useState('');
  const [requestLieu, setRequestLieu] = useState('');
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestError, setRequestError] = useState('');

  // Code session modal state
  const [selectedCodeSeance, setSelectedCodeSeance] = useState<any>(null);
  const [showCodeModal, setShowCodeModal] = useState(false);

  const loadContractDetails = useCallback(async (contratId: number) => {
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
  }, []);

  const loadData = useCallback(async () => {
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
      const activeContrats = contratsData.filter((c: ContratDTO) => 
        ['ACTIF', 'INSCRIT', 'EN_FORMATION', 'CODE_REUSSI', 'CIRCULATION_REUSSIE', 'PARK_REUSSI', 'PERMIS_OBTENU'].includes(c.statut)
      );
      setAllContrats(activeContrats);

      // Si un contrat est déjà sélectionné, on essaie de le garder, sinon on prend le premier actif
      setContrat(prev => {
        const current = prev ? activeContrats.find((c: ContratDTO) => c.id === prev.id) : null;
        return current || activeContrats[0] || null;
      });

      setDemandes(demandesData);
      setSeancesCode(seancesCodeData);
      setMesInscriptionsCode(mesInscriptionsData);
      setRefreshTrigger(prev => prev + 1);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (contrat) {
      loadContractDetails(contrat.id);
    }
  }, [contrat?.id, refreshTrigger, loadContractDetails]);

  const fetchMyPlanning = useCallback(async (weekStart: string) => {
    return planningService.getMonPlanning(weekStart, contrat?.id);
  }, [contrat?.id]);

  const fetchCoachPlanning = useCallback(async (weekStart: string) => {
    if (!contrat?.moniteurId) return [];
    return planningService.getMoniteurPlanning(contrat.moniteurId, weekStart);
  }, [contrat?.moniteurId]);

  const fetchTrainerCodePlanning = useCallback(async (weekStart: string) => {
    if (!contrat?.formateurCodeId) return [];
    return planningService.getFormateurPlanningById(contrat.formateurCodeId, weekStart);
  }, [contrat?.formateurCodeId]);

  const handleSlotClick = (date: string, time: string) => {
    setRequestDate(date);
    setRequestTime(time);
    setRequestError('');
    setShowRequestModal(true);
  };

  const handleRequestSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setRequestError('');
    setRequestLoading(true);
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
    } finally {
      setRequestLoading(false);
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setDocUploading(type);
    try {
      await documentService.upload(user.userId, file, type);
      toast.success(`${type} mis à jour !`);
      const data = await documentService.getByEleve(user.userId);
      setDocuments(data);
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

  const pendingCount = useMemo(() => demandes.filter(d => d.statut === 'EN_ATTENTE').length, [demandes]);
  const modifiedCount = useMemo(() => demandes.filter(d => d.statut === 'MODIFIEE').length, [demandes]);

  return {
    user,
    activeTab, setActiveTab,
    loading,
    eleve,
    contrat, setContrat,
    allContrats,
    demandes,
    seancesCode,
    mesInscriptionsCode,
    activeSubTab, setActiveSubTab,
    documents,
    docUploading,
    paiements,
    remboursements,
    loadingReleve,
    refreshTrigger,
    setRefreshTrigger,
    
    // Request modal
    showRequestModal, setShowRequestModal,
    requestDate, setRequestDate,
    requestTime, setRequestTime,
    requestComment, setRequestComment,
    requestLieu, setRequestLieu,
    requestLoading,
    requestError,
    handleSlotClick,
    handleRequestSession,

    // Code session modal
    selectedCodeSeance, setSelectedCodeSeance,
    showCodeModal, setShowCodeModal,

    // Actions
    loadData,
    fetchMyPlanning,
    fetchCoachPlanning,
    fetchTrainerCodePlanning,
    handleAccepterProposition,
    handleRefuserProposition,
    handleAnnulerDemande,
    handleInscrireCode,
    handleDesinscrireCode,
    handleFileUpload,
    handleDownload,
    
    // Stats
    pendingCount,
    modifiedCount
  };
}
