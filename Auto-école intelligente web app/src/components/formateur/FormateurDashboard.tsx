import React, { Suspense, lazy } from 'react';
import { Header } from '../shared/Header';
import { Calendar, CheckSquare, Users, FileText, ChevronDown, Plus, FileCheck, Clock } from 'lucide-react';
import { useFormateurDashboard, TabType, ExamSectionType } from '../../hooks/formateur/useFormateurDashboard';

// ==========================================
// 1. IMPORTATION DIFFÉRÉE (LAZY LOADING)
// ==========================================
// Permet de ne charger les composants que lorsque l'onglet est cliqué (optimisation).
const PlanningTab = lazy(() => import('./tabs/PlanningTab').then(m => ({ default: m.PlanningTab })));
const PresenceTab = lazy(() => import('./tabs/PresenceTab').then(m => ({ default: m.PresenceTab })));
const ElevesTab = lazy(() => import('./tabs/ElevesTab').then(m => ({ default: m.ElevesTab })));
const ExamsTab = lazy(() => import('./tabs/ExamsTab').then(m => ({ default: m.ExamsTab })));

// Modals
import { CreateSeanceModal } from './modals/CreateSeanceModal';
import { EleveDetailsModal } from './modals/EleveDetailsModal';
import { EditExamModal } from './modals/EditExamModal';

export function FormateurDashboard() {
  // ==========================================
  // 2. LE CERVEAU (HOOK PERSONNALISÉ)
  // ==========================================
  // Récupération de l'état global et de toutes les fonctions métier.
  const {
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
    selectedEleve,

    // History
    historyEleveId,
    historyContratId,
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
    lastExam,
    lastExamResultat,
    examHistory,
    loadingExam,
    handlePlanifyExam,
    handleSaveResult,
    handleAnnulerExamen,
    handleModifierExamenClick,
    handleUpdateExamen,
    handleCancelSeance
  } = useFormateurDashboard();

  // ==========================================
  // 3. ÉCRAN DE CHARGEMENT
  // ==========================================
  // Affiche un spinner pendant l'appel initial à l'API.
  if (loading && mesContrats.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement de votre espace...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // 4. CONFIGURATION DU MENU
  // ==========================================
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

  // ==========================================
  // 5. RENDU DE L'INTERFACE PRINCIPALE
  // ==========================================
  return (
    <div className="min-h-screen bg-gray-50">
      {/* --- A. LE HEADER (En-tête) --- */}
      <Header 
        title="Espace Formateur Code" 
        userName={user?.nomComplet || 'Formateur'} 
        role="Formateur Code de la Route" 
        tabs={tabs}
        activeTab={activeTab}
        onTabSelect={(id) => setActiveTab(id as TabType)}
      />

      {/* --- B. LE MENU DESKTOP --- */}
      {/* Navigation par onglets Desktop avec Dropdown pour la partie "Examens" */}
      <div className="bg-white border-b hidden md:block sticky top-0 z-40">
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
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`flex items-center gap-2 px-6 py-4 font-medium transition whitespace-nowrap ${activeTab === tab.id
                      ? 'text-orange-600 border-b-2 border-orange-600'
                      : 'text-gray-600 hover:text-gray-900'
                      }`}
                  >
                    <Icon className="w-5 h-5" />
                    {tab.label}
                    {hasSubSections && <ChevronDown className="w-4 h-4 ml-1 transition-transform group-hover:rotate-180" />}
                  </button>

                  {hasSubSections && (showExamDropdown || activeTab === 'exams') && (
                    <div className={`absolute top-full left-0 w-72 bg-white shadow-2xl rounded-b-2xl border-t-2 border-orange-500 py-3 z-50 transition-all duration-200 ${showExamDropdown ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'}`}>
                      {tab.subSections?.map((sub) => (
                        <button
                          key={sub.id}
                          onClick={() => {
                            setActiveTab('exams');
                            setActiveExamSection(sub.id as ExamSectionType);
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

      {/* --- C. LA ZONE DE CONTENU CENTRAL (TABS) --- */}
      <main className="container mx-auto px-6 py-8">
        <Suspense fallback={
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        }>
          {activeTab === 'planning' && (
            <PlanningTab 
              planningEvents={planningEvents}
              onAddSeance={() => setShowCreateSeanceModal(true)}
              onCancelSeance={handleCancelSeance}
            />
          )}

          {activeTab === 'presence' && (
            <PresenceTab 
              seances={seances}
              selectedSeanceId={selectedSeanceId}
              setSelectedSeanceId={setSelectedSeanceId}
              inscritsLoading={inscritsLoading}
              inscrits={inscrits}
              presences={presences}
              togglePresence={togglePresence}
              handleSavePresences={handleSavePresences}
            />
          )}

          {activeTab === 'mes-eleves' && (
            <ElevesTab mesContrats={mesContrats} />
          )}

          {activeTab === 'exams' && (
            <ExamsTab 
              activeExamSection={activeExamSection}
              mesExamensPlanifies={mesExamensPlanifies}
              mesEleves={mesEleves}
              mesContrats={mesContrats}
              creationContrats={creationContrats}
              resultatContrats={resultatContrats}
              examState={examState}
              setExamState={setExamState}
              examResultState={examResultState}
              setExamResultState={setExamResultState}
              lastExam={lastExam}
              lastExamResultat={lastExamResultat}
              examHistory={examHistory}
              loadingExam={loadingExam}
              handleEleveSelection={handleEleveSelection}
              handlePlanifyExam={handlePlanifyExam}
              handleSaveResult={handleSaveResult}
              handleAnnulerExamen={handleAnnulerExamen}
              handleModifierExamenClick={handleModifierExamenClick}
              historyEleveId={historyEleveId}
              historyContratId={historyContratId}
              historyContrats={historyContrats}
              fullExamHistory={fullExamHistory}
              loadingHistory={loadingHistory}
              handleHistoryEleveSelection={handleHistoryEleveSelection}
              fetchFullHistory={fetchFullHistory}
            />
          )}
        </Suspense>
      </main>

      {/* ========================================== */}
      {/* 6. LA ZONE DES MODALES (FENÊTRES CACHÉES)  */}
      {/* ========================================== */}
      {/* Ces composants sont toujours dans le DOM, invisibles par défaut. */}
      <CreateSeanceModal 
        isOpen={showCreateSeanceModal}
        onClose={() => setShowCreateSeanceModal(false)}
        newSeance={newSeance}
        setNewSeance={setNewSeance}
        onSubmit={handleCreateSeance}
      />

      <EleveDetailsModal 
        isOpen={showEleveModal}
        onClose={() => setShowEleveModal(false)}
        selectedEleve={selectedEleve}
      />

      <EditExamModal 
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        editingExam={editingExam}
        setEditingExam={setEditingExam}
        onSubmit={handleUpdateExamen}
      />
    </div>
  );
}