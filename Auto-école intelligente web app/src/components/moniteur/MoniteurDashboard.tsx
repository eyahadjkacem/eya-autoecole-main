import React, { Suspense, lazy } from 'react';
import { Header } from '../shared/Header';
import { Calendar, Users, FileText, Car, AlertCircle, ChevronDown } from 'lucide-react';
import { MobileTab } from '../mobile/MobileNavigation';
import { useMoniteurDashboard, TabType, ExamTabType } from '../../hooks/moniteur/useMoniteurDashboard';

// ==========================================
// 1. IMPORTATION DIFFÉRÉE (LAZY LOADING)
// ==========================================
// Permet de ne charger les composants que lorsque l'onglet est cliqué (optimisation).
// Lazy loading for tabs to optimize performance
const PlanningTab = lazy(() => import('./tabs/PlanningTab').then(m => ({ default: m.PlanningTab })));
const DemandesTab = lazy(() => import('./tabs/DemandesTab').then(m => ({ default: m.DemandesTab })));
const ElevesTab = lazy(() => import('./tabs/ElevesTab').then(m => ({ default: m.ElevesTab })));
const VehiculeTab = lazy(() => import('./tabs/VehiculeTab').then(m => ({ default: m.VehiculeTab })));
const ExamsTab = lazy(() => import('./tabs/ExamsTab').then(m => ({ default: m.ExamsTab })));

// Modals
import { RefusalModal } from './modals/RefusalModal';
import { CancelSeanceModal } from './modals/CancelSeanceModal';
import { EditDemandeModal } from './modals/EditDemandeModal';
import { AddSeanceModal } from './modals/AddSeanceModal';
import { PresenceModal } from './modals/PresenceModal';
import { EditExamModal } from './modals/EditExamModal';
import { CancelVehiculeSessionsModal } from './modals/CancelVehiculeSessionsModal';

export function MoniteurDashboard() {
  // ==========================================
  // 2. LE CERVEAU (HOOK PERSONNALISÉ)
  // ==========================================
  // Récupération de l'état global et de toutes les fonctions métier.
  const {
    user,
    activeTab, setActiveTab,
    loading,
    mesEleves,
    mesContrats,
    mesSeances,
    demandesEnAttente,
    monVehicule,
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
    handleApprouver,
    handleRefuser,
    handleModifier,
    modalError, setModalError
  } = useMoniteurDashboard();

  // ==========================================
  // 3. ÉCRAN DE CHARGEMENT
  // ==========================================
  // Affiche un spinner pendant l'appel initial à l'API.
  if (loading && mesEleves.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement de votre espace...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // 4. CONFIGURATION DU MENU
  // ==========================================
  const tabs: MobileTab[] = [
    { id: 'planning', label: 'Planning', icon: Calendar },
    { id: 'demandes', label: 'Demandes', icon: AlertCircle, badge: demandesEnAttente.length },
    { id: 'eleves', label: 'Contrats', icon: Users },
    { id: 'exams', label: 'Examens', icon: FileText },
    { id: 'vehicule', label: 'Véhicule', icon: Car },
  ];

  // ==========================================
  // 5. RENDU DE L'INTERFACE PRINCIPALE
  // ==========================================
  return (
    <div className="min-h-screen bg-gray-50">
      {/* --- A. LE HEADER (En-tête) --- */}
      <Header
        title="Espace Moniteur"
        userName={user?.nomComplet || "Moniteur"}
        role="Moniteur de Conduite"
        tabs={tabs}
        activeTab={activeTab}
        onTabSelect={(id) => setActiveTab(id as TabType)}
      />

      {/* --- B. LE MENU DESKTOP --- */}
      {/* Barre de navigation horizontale avec Dropdown complexe pour les "Examens" */}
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

      {/* --- C. LA ZONE DE CONTENU CENTRAL (TABS) --- */}
      <main className="container mx-auto px-6 py-8">
        <Suspense fallback={
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        }>
          {activeTab === 'planning' && (
            <PlanningTab 
              mesSeances={mesSeances}
              mesEleves={mesEleves}
              monVehicule={monVehicule}
              refreshTrigger={refreshTrigger}
              onAddSeance={() => {
                setModalError(null);
                setShowAddSeanceModal(true);
              }}
              onEventClick={(seance) => {
                setSelectedSeance(seance);
                setShowPresenceModal(true);
              }}
            />
          )}

          {activeTab === 'demandes' && (
            <DemandesTab 
              demandesEnAttente={demandesEnAttente}
              onApprouver={handleApprouver}
              onModifier={handleModifier}
              onRefuser={handleRefuser}
            />
          )}

          {activeTab === 'eleves' && (
            <ElevesTab mesContrats={mesContrats} />
          )}

          {activeTab === 'vehicule' && (
            <VehiculeTab 
              monVehicule={monVehicule}
              vehiculeStatusForm={vehiculeStatusForm}
              setVehiculeStatusForm={setVehiculeStatusForm}
              onSubmitStatus={handleUpdateVehiculeStatus}
            />
          )}

          {activeTab === 'exams' && (
            <ExamsTab 
              activeExamTab={activeExamTab}
              plannedExams={plannedExams}
              examHistory={examHistory}
              mesContrats={mesContrats}
              selectedHistoryContrat={selectedHistoryContrat}
              setSelectedHistoryContrat={setSelectedHistoryContrat}
              examForm={examForm}
              setExamForm={setExamForm}
              handlePlanifyExam={handlePlanifyExam}
              handleCancelExam={handleCancelExam}
              resultForm={resultForm}
              setResultForm={setResultForm}
              handleSaveResult={handleSaveResult}
              setShowEditExamModal={setShowEditExamModal}
              setExamToEdit={setExamToEdit}
              loadHistory={loadHistory}
            />
          )}
        </Suspense>
      </main>

      {/* ========================================== */}
      {/* 6. LA ZONE DES MODALES (FENÊTRES CACHÉES)  */}
      {/* ========================================== */}
      {/* Composants invisibles par défaut, activés par les états locaux (ex: showRefusalModal) */}
      <RefusalModal 
        isOpen={showRefusalModal}
        onClose={() => setShowRefusalModal(false)}
        reason={refusalReason}
        setReason={setRefusalReason}
        onConfirm={confirmRefusal}
      />

      <CancelSeanceModal 
        isOpen={showCancelSeanceModal}
        onClose={() => setShowCancelSeanceModal(false)}
        reason={cancelSeanceReason}
        setReason={setCancelSeanceReason}
        onConfirm={confirmSeanceCancellation}
      />

      <EditDemandeModal 
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        selectedDemande={selectedDemande}
        editDate={editDate}
        setEditDate={setEditDate}
        editTime={editTime}
        setEditTime={setEditTime}
        editLieu={editLieu}
        setEditLieu={setEditLieu}
        editCommentaire={editCommentaire}
        setEditCommentaire={setEditCommentaire}
        modalError={modalError}
        onSave={handleSaveModification}
      />

      <AddSeanceModal 
        isOpen={showAddSeanceModal}
        onClose={() => setShowAddSeanceModal(false)}
        newSeance={newSeance}
        setNewSeance={setNewSeance}
        mesContrats={mesContrats}
        modalError={modalError}
        onSubmit={handleAddSeance}
      />

      <PresenceModal 
        isOpen={showPresenceModal}
        onClose={() => setShowPresenceModal(false)}
        selectedSeance={selectedSeance}
        onMarquerPresence={handleMarquerPresence}
        onAnnulerSeance={handleAnnulerSeance}
      />

      <EditExamModal 
        isOpen={showEditExamModal}
        onClose={() => setShowEditExamModal(false)}
        examToEdit={examToEdit}
        setExamToEdit={setExamToEdit}
        onSubmit={handleUpdateExam}
      />

      <CancelVehiculeSessionsModal 
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        upcomingSessions={upcomingSessions}
        onCancelSessions={handleCancelSessions}
        loading={cancelLoading}
      />
    </div>
  );
}