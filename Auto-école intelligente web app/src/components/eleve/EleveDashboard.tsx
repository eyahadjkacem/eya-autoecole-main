import React, { Suspense, lazy } from 'react';
import { Header } from '../shared/Header';
import { Calendar, Send, FileText, FileStack, Clock, ChevronDown } from 'lucide-react';
import { MobileTab } from '../mobile/MobileNavigation';
import { useEleveDashboard, TabType } from '../../hooks/eleve/useEleveDashboard';

// ==========================================
// 1. IMPORTATION DIFFÉRÉE (LAZY LOADING)
// ==========================================
// Permet de ne charger les composants que lorsque l'onglet est cliqué (optimisation).
// Lazy loading for tabs to optimize performance
const PlanningTab = lazy(() => import('./tabs/PlanningTab').then(m => ({ default: m.PlanningTab })));
const ConduiteTab = lazy(() => import('./tabs/ConduiteTab').then(m => ({ default: m.ConduiteTab })));
const CodeTab = lazy(() => import('./tabs/CodeTab').then(m => ({ default: m.CodeTab })));
const DocumentsTab = lazy(() => import('./tabs/DocumentsTab').then(m => ({ default: m.DocumentsTab })));
const ReleveTab = lazy(() => import('./tabs/ReleveTab').then(m => ({ default: m.ReleveTab })));

// Modals
import { RequestSessionModal } from './modals/RequestSessionModal';
import { CodeSessionModal } from './modals/CodeSessionModal';

export function EleveDashboard() {
  // ==========================================
  // 2. LE CERVEAU (HOOK PERSONNALISÉ)
  // ==========================================
  // Récupération de l'état global et de toutes les fonctions métier.
  const {
    activeTab, setActiveTab,
    loading,
    eleve,
    contrat, setContrat,
    allContrats,
    demandes,
    mesInscriptionsCode,
    activeSubTab, setActiveSubTab,
    documents,
    docUploading,
    paiements,
    remboursements,
    loadingReleve,
    refreshTrigger,
    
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
  } = useEleveDashboard();

  // ==========================================
  // 3. ÉCRAN DE CHARGEMENT
  // ==========================================
  // Affiche un spinner pendant l'appel initial à l'API.
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header title="Espace Élève" role="Élève" />
        <div className="flex flex-col items-center justify-center h-96 gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600"></div>
          <p className="text-gray-500 font-medium animate-pulse">Chargement de votre espace...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // 4. CONFIGURATION DU MENU & CALCULS
  // ==========================================
  const tabs: MobileTab[] = [
    { id: 'mon-planning', label: 'Planning', icon: Calendar },
    { id: 'demander-seance', label: 'Conduite', icon: Send, badge: pendingCount + modifiedCount },
    { id: 'seances-code', label: 'Code', icon: FileText },
    { id: 'mes-documents', label: 'Documents', icon: Clock },
    { id: 'mon-releve', label: 'Relevé', icon: FileStack },
  ];

  const validatedDocsCount = documents.filter(d => d.statut === 'VALIDATED').length;
  const totalRequired = 3; 
  const progressPercent = Math.min((validatedDocsCount / totalRequired) * 100, 100);

  // ==========================================
  // 5. RENDU DE L'INTERFACE PRINCIPALE
  // ==========================================
  return (
    <div className="min-h-screen bg-[#fafbfc] text-gray-900 pb-20 md:pb-0">
      {/* --- A. LE HEADER (En-tête) --- */}
      <div className="print:hidden">
        <Header 
          title="Espace Élève" 
          userName={eleve ? `${eleve.prenom} ${eleve.nom}` : 'Élève'} 
          role="Élève" 
          tabs={tabs}
          activeTab={activeTab}
          onTabSelect={(id) => setActiveTab(id as TabType)}
        />
        
        {/* --- B. LE MENU DESKTOP --- */}
        {/* Menu avec Dropdown dynamique pour le choix du contrat de l'élève */}
        <div className="bg-white border-b sticky top-0 z-40 hidden md:block">
          <div className="container mx-auto px-6 py-2 flex items-center justify-between">
            <div className="flex gap-1">
              {tabs.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id as TabType)}
                  className={`px-4 py-3 border-b-2 transition-all text-xs font-black uppercase tracking-widest ${activeTab === tab.id ? 'border-cyan-600 text-cyan-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
                  {tab.label}
                  {tab.badge ? (
                    <span className="ml-2 bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-full">
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>

            {allContrats.length > 0 && (
              <div className="relative group">
                <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-xl transition font-bold text-xs text-gray-700 border border-gray-100">
                  <span className="text-gray-400 font-medium">Contrat:</span>
                  <span className="text-cyan-600">{contrat?.numeroContrat}</span>
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </button>
                <div className="absolute top-full right-0 mt-1 w-64 bg-white rounded-xl shadow-2xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 overflow-hidden">
                  <div className="p-3 bg-gray-50 border-b border-gray-100">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Vos Contrats Actifs</p>
                  </div>
                  {allContrats.map(c => (
                    <button 
                      key={c.id} 
                      onClick={() => setContrat(c)}
                      className={`w-full text-left px-4 py-3 text-xs font-bold hover:bg-cyan-50 flex items-center justify-between transition-colors ${contrat?.id === c.id ? 'text-cyan-600 bg-cyan-50/50' : 'text-gray-600'}`}
                    >
                      <div className="flex flex-col">
                        <span>{c.numeroContrat}</span>
                        <span className="text-[9px] text-gray-400 font-medium">{c.permisLibelle}</span>
                      </div>
                      {contrat?.id === c.id && <div className="w-1.5 h-1.5 rounded-full bg-cyan-600 shadow-sm shadow-cyan-200"></div>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- C. LA ZONE DE CONTENU CENTRAL (TABS) --- */}
      <main className="container mx-auto px-4 md:px-6 py-8">
        <Suspense fallback={
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600"></div>
          </div>
        }>
          {activeTab === 'mon-planning' && (
            <PlanningTab 
              contrat={contrat} 
              fetchMyPlanning={fetchMyPlanning} 
              refreshTrigger={refreshTrigger} 
            />
          )}

          {activeTab === 'demander-seance' && (
            <ConduiteTab 
              contrat={contrat}
              activeSubTab={activeSubTab}
              setActiveSubTab={setActiveSubTab}
              demandes={demandes}
              modifiedCount={modifiedCount}
              fetchCoachPlanning={fetchCoachPlanning}
              handleSlotClick={handleSlotClick}
              setShowRequestModal={setShowRequestModal}
              handleAccepterProposition={handleAccepterProposition}
              handleRefuserProposition={handleRefuserProposition}
              handleAnnulerDemande={handleAnnulerDemande}
              refreshTrigger={refreshTrigger}
            />
          )}

          {activeTab === 'seances-code' && (
            <CodeTab 
              contrat={contrat}
              fetchTrainerCodePlanning={fetchTrainerCodePlanning}
              handleEventClick={(event: any) => {
                setSelectedCodeSeance(event);
                setShowCodeModal(true);
              }}
            />
          )}

          {activeTab === 'mes-documents' && (
            <DocumentsTab 
              documents={documents}
              docUploading={docUploading}
              handleFileUpload={handleFileUpload}
              handleDownload={handleDownload}
              validatedDocsCount={validatedDocsCount}
              totalRequired={totalRequired}
              progressPercent={progressPercent}
            />
          )}

          {activeTab === 'mon-releve' && (
            <ReleveTab 
              eleve={eleve}
              contrat={contrat}
              paiements={paiements}
              remboursements={remboursements}
              loadingReleve={loadingReleve}
            />
          )}
        </Suspense>
      </main>

      {/* ========================================== */}
      {/* 6. LA ZONE DES MODALES (FENÊTRES CACHÉES)  */}
      {/* ========================================== */}
      {/* Ces composants sont toujours dans le DOM, invisibles par défaut. */}
      <RequestSessionModal 
        isOpen={showRequestModal}
        onClose={() => setShowRequestModal(false)}
        requestDate={requestDate}
        setRequestDate={setRequestDate}
        requestTime={requestTime}
        setRequestTime={setRequestTime}
        requestLieu={requestLieu}
        setRequestLieu={setRequestLieu}
        requestComment={requestComment}
        setRequestComment={setRequestComment}
        requestLoading={requestLoading}
        requestError={requestError}
        onSubmit={handleRequestSession}
      />

      <CodeSessionModal 
        isOpen={showCodeModal}
        onClose={() => setShowCodeModal(false)}
        selectedCodeSeance={selectedCodeSeance}
        mesInscriptionsCode={mesInscriptionsCode}
        handleInscrireCode={handleInscrireCode}
        handleDesinscrireCode={handleDesinscrireCode}
      />
    </div>
  );
}
