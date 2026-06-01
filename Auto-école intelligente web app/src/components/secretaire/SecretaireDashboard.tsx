import React, { Suspense, lazy } from 'react';
import { Header } from '../shared/Header';
import { Users, DollarSign, UserPlus, FileText, FileStack, ChevronDown } from 'lucide-react';
import { useSecretaireDashboard, TabType } from '../../hooks/secretaire/useSecretaireDashboard';

// ==========================================
// 1. IMPORTATION DIFFÉRÉE (LAZY LOADING)
// ==========================================
// Les composants lourds (comme les onglets) ne sont téléchargés par le navigateur 
// que lorsque l'utilisateur clique dessus. Cela améliore considérablement les performances.
const CandidatsTab = lazy(() => import('./tabs/CandidatsTab').then(m => ({ default: m.CandidatsTab })));
const ElevesTab = lazy(() => import('./tabs/ElevesTab').then(m => ({ default: m.ElevesTab })));
const ContratsTab = lazy(() => import('./tabs/ContratsTab').then(m => ({ default: m.ContratsTab })));
const PaiementsTab = lazy(() => import('./tabs/PaiementsTab').then(m => ({ default: m.PaiementsTab })));
const ReleveCompteTab = lazy(() => import('./tabs/ReleveCompteTab').then(m => ({ default: m.ReleveCompteTab })));

// Modals
import { AddContratModal } from './modals/AddContratModal';
import { EditContratModal } from './modals/EditContratModal';
import { EditEleveModal } from './modals/EditEleveModal';
import { RejectDocModal } from './modals/RejectDocModal';
import { MobileTab } from '../mobile/MobileNavigation';

export function SecretaireDashboard() {
  // ==========================================
  // 2. LE CERVEAU (HOOK PERSONNALISÉ)
  // ==========================================
  // On récupère TOUTES les variables d'état (state) et les fonctions 
  // depuis notre Hook. Ce composant Parent va ensuite les distribuer aux enfants.
  const {
    activeTab, setActiveTab,
    eleves, moniteurs, formateurs, permisList, contrats, paiements, depenses,
    loading,
    showCandidatsDropdown, setShowCandidatsDropdown,
    showArchivedEleves, setShowArchivedEleves,
    filterName, setFilterName,
    filterCin, setFilterCin,
    
    // Inscription
    inscForm, setInscForm,
    inscLoading, handleInscription,

    // Contrat
    showAddContrat, setShowAddContrat,
    contratForm, setContratForm,
    contratLoading, handleCreateContrat,
    showEditContrat, setShowEditContrat,
    editingContrat, openEditContrat,
    editContratForm, setEditContratForm,
    handleEditContrat,
    handleTerminate,
    handleArchive,

    // Eleve
    showEditEleve, setShowEditEleve,
    openEditEleve,
    editEleveForm, setEditEleveForm,
    eleveLoading, handleUpdateEleve,
    handleArchiveEleve, handleReactivateEleve,

    // Paiement
    paiForm, setPaiForm,
    eleveContrats,
    paiLoading, handlePaiement, handleValiderPaiement,

    // Relevé
    releveEleveId, setReleveEleveId,
    releveContratId, setReleveContratId,

    // Documents
    selectedEleveIdForDocs, setSelectedEleveIdForDocs,
    eleveDocuments, docUploading,
    fetchDocuments, handleFileUpload, handleDeleteDocument,
    handleDownload, handleViewDoc, handleValiderDoc,
    showRejectModal, setShowRejectModal,
    setSelectedDocToReject,
    rejectMotif, setRejectMotif, handleRefuserDoc
  } = useSecretaireDashboard();

  // ==========================================
  // 3. FONCTIONS UTILITAIRES & CONFIGURATION
  // ==========================================
  const statusColor = (statut: string) => {
    switch (statut) {
      case 'EN_FORMATION': return 'bg-green-100 text-green-700';
      case 'CODE_REUSSI': return 'bg-blue-100 text-blue-700';
      case 'PERMIS_OBTENU': return 'bg-purple-100 text-purple-700';
      case 'ARCHIVE': return 'bg-gray-100 text-gray-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  const tabs: MobileTab[] = [
    { id: 'candidats', label: 'Candidats', icon: UserPlus },
    { id: 'eleves', label: 'Liste Élèves', icon: Users },
    { id: 'contrats', label: 'Contrats', icon: FileText },
    { id: 'paiements', label: 'Finances', icon: DollarSign },
    { id: 'releve-compte', label: 'Relevé', icon: FileStack },
  ];

  // ==========================================
  // 4. ÉCRAN DE CHARGEMENT
  // ==========================================
  // Si le Hook est en train de récupérer les données du Backend, on affiche un spinner.
  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600 font-medium">Chargement de votre espace secrétaire...</p>
      </div>
    </div>
  );

  // ==========================================
  // 5. RENDU DE L'INTERFACE PRINCIPALE
  // ==========================================
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* --- A. LE HEADER (En-tête) --- */}
      <div className="print:hidden">
        <Header 
          title="Espace Secrétaire" 
          role="Secrétaire" 
          tabs={tabs}
          activeTab={activeTab}
          onTabSelect={(id) => setActiveTab(id as TabType)}
        />
      </div>

      {/* --- B. LE MENU DESKTOP --- */}
      <div className="bg-white border-b print:hidden hidden md:block sticky top-0 z-40">
        <div className="container mx-auto px-6">
          <div className="flex gap-1">
            <div
              className="relative group"
              onMouseEnter={() => setShowCandidatsDropdown(true)}
              onMouseLeave={() => setShowCandidatsDropdown(false)}
            >
              <button
                className={`flex items-center gap-2 px-6 py-4 font-medium transition ${['candidats', 'eleves', 'contrats', 'releve-compte'].includes(activeTab)
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                <Users className="w-5 h-5" />
                Candidats
                <ChevronDown className={`w-4 h-4 ml-1 transition-transform ${showCandidatsDropdown ? 'rotate-180' : ''}`} />
              </button>

              <div className={`absolute left-0 w-56 bg-white shadow-xl rounded-b-xl border border-gray-100 z-50 transition-all duration-200 ${showCandidatsDropdown ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'}`}>
                <button onClick={() => { setActiveTab('candidats'); setShowCandidatsDropdown(false); }} className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition">Inscriptions</button>
                <button onClick={() => { setActiveTab('eleves'); setShowCandidatsDropdown(false); }} className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition">Liste des Élèves</button>
                <button onClick={() => { setActiveTab('contrats'); setShowCandidatsDropdown(false); }} className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition">Contrats</button>
                <button onClick={() => { setActiveTab('releve-compte'); setShowCandidatsDropdown(false); }} className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition">Relevé Élève</button>
              </div>
            </div>

            {tabs.filter(t => !['candidats', 'eleves', 'contrats', 'releve-compte'].includes(t.id)).map((tab) => {
              const Icon = tab.icon; 
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition ${activeTab === tab.id ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-600 hover:text-gray-900'}`}>
                  <Icon className="w-5 h-5" />{tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* --- C. LA ZONE DE CONTENU CENTRAL (TABS) --- */}
      <main className="container mx-auto px-6 py-8">
        {/* Suspense affiche un spinner pendant le Lazy Loading d'un onglet */}
        <Suspense fallback={
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        }>
          {activeTab === 'candidats' && (
            <CandidatsTab 
              inscForm={inscForm} setInscForm={setInscForm} inscLoading={inscLoading} handleInscription={handleInscription}
              permisList={permisList} moniteurs={moniteurs} formateurs={formateurs} eleves={eleves}
              selectedEleveIdForDocs={selectedEleveIdForDocs} setSelectedEleveIdForDocs={setSelectedEleveIdForDocs}
              eleveDocuments={eleveDocuments} docUploading={docUploading} fetchDocuments={fetchDocuments}
              handleFileUpload={handleFileUpload} handleViewDoc={handleViewDoc} handleDownload={handleDownload}
              handleValiderDoc={handleValiderDoc} handleDeleteDocument={handleDeleteDocument}
              setSelectedDocToReject={setSelectedDocToReject} setShowRejectModal={setShowRejectModal}
            />
          )}

          {activeTab === 'eleves' && (
            <ElevesTab 
              eleves={eleves} showArchivedEleves={showArchivedEleves} setShowArchivedEleves={setShowArchivedEleves}
              filterName={filterName} setFilterName={setFilterName} filterCin={filterCin} setFilterCin={setFilterCin}
              openEditEleve={openEditEleve} handleArchiveEleve={handleArchiveEleve} handleReactivateEleve={handleReactivateEleve}
              onViewReleve={(id) => { setReleveEleveId(String(id)); setActiveTab('releve-compte'); }}
              statusColor={statusColor}
            />
          )}

          {activeTab === 'contrats' && (
            <ContratsTab 
              contrats={contrats} setShowAddContrat={setShowAddContrat} 
              openEditContrat={openEditContrat} handleTerminate={handleTerminate}
              handleArchive={handleArchive}
            />
          )}

          {activeTab === 'paiements' && (
            <PaiementsTab 
              eleves={eleves} eleveContrats={eleveContrats} paiements={paiements} 
              paiForm={paiForm} setPaiForm={setPaiForm} paiLoading={paiLoading} handlePaiement={handlePaiement}
              onValiderPaiement={handleValiderPaiement}
            />
          )}

          {activeTab === 'releve-compte' && (
            <ReleveCompteTab 
              eleves={eleves} contrats={contrats} paiements={paiements} depenses={depenses}
              releveEleveId={releveEleveId} setReleveEleveId={setReleveEleveId}
              releveContratId={releveContratId} setReleveContratId={setReleveContratId}
            />
          )}
        </Suspense>
      </main>

      {/* ========================================== */}
      {/* 6. LA ZONE DES MODALES (FENÊTRES CACHÉES)  */}
      {/* ========================================== */}
      {/* Ces composants sont toujours "là" dans le DOM, mais invisibles (isOpen=false). */}
      <AddContratModal 
        isOpen={showAddContrat} onClose={() => setShowAddContrat(false)}
        eleves={eleves} permisList={permisList} moniteurs={moniteurs} formateurs={formateurs}
        contratForm={contratForm} setContratForm={setContratForm} contratLoading={contratLoading} onSubmit={handleCreateContrat}
      />

      <EditContratModal 
        isOpen={showEditContrat} onClose={() => setShowEditContrat(false)}
        editingContrat={editingContrat} permisList={permisList} moniteurs={moniteurs} formateurs={formateurs}
        editContratForm={editContratForm} setEditContratForm={setEditContratForm} contratLoading={contratLoading} onSubmit={handleEditContrat}
      />

      <EditEleveModal 
        isOpen={showEditEleve} onClose={() => setShowEditEleve(false)}
        editEleveForm={editEleveForm} setEditEleveForm={setEditEleveForm} eleveLoading={eleveLoading} onSubmit={handleUpdateEleve}
      />

      <RejectDocModal 
        isOpen={showRejectModal} onClose={() => setShowRejectModal(false)}
        rejectMotif={rejectMotif} setRejectMotif={setRejectMotif} onSubmit={handleRefuserDoc}
      />
    </div>
  );
}
