import React, { Suspense, lazy } from 'react';
import { Header } from '../shared/Header';
import { 
  Users, TrendingUp, Clock, CheckCircle, Car, UserCheck, DollarSign, Plus, 
  FileText, Calendar, ChevronDown, UserPlus, FileStack 
} from 'lucide-react';
import { useAdminDashboard, TabType } from '../../hooks/admin/useAdminDashboard';
import { MobileTab } from '../mobile/MobileNavigation';

// ==========================================
// 1. IMPORTATION DIFFÉRÉE (LAZY LOADING)
// ==========================================
// Les composants lourds (comme les onglets) ne sont téléchargés par le navigateur 
// que lorsque l'utilisateur clique dessus. Cela améliore considérablement les performances.
const DashboardTab = lazy(() => import('./tabs/DashboardTab').then(m => ({ default: m.DashboardTab })));
const PlanningTab = lazy(() => import('./tabs/PlanningTab').then(m => ({ default: m.PlanningTab })));
const InscriptionsTab = lazy(() => import('./tabs/InscriptionsTab').then(m => ({ default: m.InscriptionsTab })));
const ListeElevesTab = lazy(() => import('./tabs/ListeElevesTab').then(m => ({ default: m.ListeElevesTab })));
const ContratsTab = lazy(() => import('./tabs/ContratsTab').then(m => ({ default: m.ContratsTab })));
const EmployesTab = lazy(() => import('./tabs/EmployesTab').then(m => ({ default: m.EmployesTab })));
const VehiculesTab = lazy(() => import('./tabs/VehiculesTab').then(m => ({ default: m.VehiculesTab })));
const FinancesTab = lazy(() => import('./tabs/FinancesTab').then(m => ({ default: m.FinancesTab })));
const ReleveCompteTab = lazy(() => import('./tabs/ReleveCompteTab').then(m => ({ default: m.ReleveCompteTab })));

// Modals (Existing and New)
import { AddEleveModal } from './modals/AddEleveModal';
import { AddEmployeModal } from './modals/AddEmployeModal';
import { AddVehiculeModal } from './modals/AddVehiculeModal';
import { AddPaiementModal } from './modals/AddPaiementModal';
import { AddDepenseModal } from './modals/AddDepenseModal';
import { ViewEleveModal } from './modals/ViewEleveModal';
import { EditEleveModal } from './modals/EditEleveModal';
import { ConfirmArchiveModal } from './modals/ConfirmArchiveModal';
import { ViewEmployeModal } from './modals/ViewEmployeModal';
import { EditEmployeModal } from './modals/EditEmployeModal';
import { ConfirmDeactivateModal } from './modals/ConfirmDeactivateModal';
import { EditVehiculeModal } from './modals/EditVehiculeModal';
import { ConfirmDeleteVehiculeModal } from './modals/ConfirmDeleteVehiculeModal';
import { AddContratModal } from './modals/AddContratModal';
import { EditContratModal } from './modals/EditContratModal';
import { RejectDocModal } from './modals/RejectDocModal';

export function AdminDashboard() {
  // ==========================================
  // 2. LE CERVEAU (HOOK PERSONNALISÉ)
  // ==========================================
  // On récupère TOUTES les variables d'état (state) et les fonctions 
  // depuis notre Hook. Ce composant Parent va ensuite les distribuer aux enfants.
  const {
    activeTab, setActiveTab, stats, eleves, moniteurs, formateurs, secretaires, 
    vehicules, paiements, depenses, permisList, contrats, loading,
    showArchived, setShowArchived, 
    showCandidatsDropdown, setShowCandidatsDropdown, 
    showArchivedEleves, setShowArchivedEleves, 
    filterName, setFilterName, 
    filterCin, setFilterCin,
    activeFinanceTab, setActiveFinanceTab,
    inscForm, setInscForm, inscLoading, handleInscription,
    showAddContrat, setShowAddContrat, 
    contratForm, setContratForm, 
    contratLoading, handleCreateContrat, 
    showEditContrat, setShowEditContrat, 
    editingContrat, openEditContrat, 
    editContratForm, setEditContratForm, 
    handleUpdateContrat, handleTerminateContrat, handleArchiveContrat,
    showAddEleve, setShowAddEleve,
    selectedEleve, setSelectedEleve, 
    showViewEleve, setShowViewEleve, 
    showEditEleve, setShowEditEleve, 
    showArchiveEleve, setShowArchiveEleve, 
    editEleveForm, setEditEleveForm, 
    eleveLoading, handleUpdateEleve, 
    openEditEleve, handleArchiveEleve, handleReactivateEleve,
    showAddEmploye, setShowAddEmploye, 
    selectedEmploye, setSelectedEmploye, 
    showViewEmploye, setShowViewEmploye, 
    showEditEmploye, setShowEditEmploye, 
    showDeactivateEmploye, setShowDeactivateEmploye, 
    handleReactivateEmploye,
    showAddVehicule, setShowAddVehicule, 
    selectedVehicule, setSelectedVehicule, 
    showEditVehicule, setShowEditVehicule, 
    showDeleteVehicule, setShowDeleteVehicule,
    showAddPaiement, setShowAddPaiement, 
    showAddDepense, setShowAddDepense, 
    handleDeleteDepense, handleValiderPaiement,
    selectedEleveIdForDocs, setSelectedEleveIdForDocs, 
    eleveDocuments, docUploading, 
    fetchDocuments, handleFileUpload, handleDeleteDocument, 
    handleDownload, handleViewDoc, handleValiderDoc, 
    showRejectModal, setShowRejectModal, 
    setSelectedDocToReject, 
    rejectMotif, setRejectMotif, handleRefuserDoc,
    releveEleveId, setReleveEleveId, 
    releveContratId, setReleveContratId, 
    loadData
  } = useAdminDashboard();

  console.log("AdminDashboard rendering - showAddEleve:", typeof showAddEleve !== 'undefined' ? "defined" : "undefined");

  // ==========================================
  // 3. FONCTIONS UTILITAIRES & CALCULS
  // ==========================================
  // Fonctions pour définir la couleur des badges selon le statut
  const statusColor = (statut: string) => {
    switch (statut) {
      case 'EN_FORMATION': return 'bg-green-100 text-green-700';
      case 'CODE_REUSSI': return 'bg-blue-100 text-blue-700';
      case 'PERMIS_OBTENU': return 'bg-purple-100 text-purple-700';
      case 'ARCHIVE': return 'bg-gray-100 text-gray-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  const vehiculeStatusColor = (statut: string) => {
    switch (statut) {
      case 'DISPONIBLE': return 'bg-green-100 text-green-700';
      case 'HORS_SERVICE': return 'bg-red-100 text-red-700';
      case 'EN_UTILISATION': return 'bg-blue-100 text-blue-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  const totalRevenu = paiements.filter(p => p.statut !== 'REMBOURSE').reduce((sum, p) => sum + p.montant, 0);
  const totalDepense = depenses.reduce((sum, d) => sum + d.montant, 0);

  // Définition de la barre de navigation principale (Icônes et Noms des onglets)
  const tabs: MobileTab[] = [
    { id: 'dashboard', label: 'Tableau de bord', icon: TrendingUp },
    { id: 'planning', label: 'Planning', icon: Calendar },
    { id: 'employes', label: 'Employés', icon: UserCheck },
    { id: 'vehicules', label: 'Véhicules', icon: Car },
    { id: 'finances', label: 'Finances', icon: DollarSign },
    { id: 'inscriptions', label: 'Candidats', icon: UserPlus },
    { id: 'liste-eleves', label: 'Élèves', icon: Users },
    { id: 'contrats', label: 'Contrats', icon: FileText },
    { id: 'releve-compte', label: 'Relevé', icon: FileStack },
  ];

  // ==========================================
  // 4. ÉCRAN DE CHARGEMENT
  // ==========================================
  // Si le Hook est en train de récupérer les données du Backend, on affiche un spinner.
  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Espace Admin" role="Administrateur" />
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des données...</p>
        </div>
      </div>
    </div>
  );

  // ==========================================
  // 5. RENDU DE L'INTERFACE PRINCIPALE
  // ==========================================
  return (
    <div className="min-h-screen bg-gray-50">
      {/* --- A. LE HEADER (En-tête) --- */}
      <div className="print:hidden">
        <Header 
          title="Espace Admin" 
          userName="Admin" 
          role="Administrateur" 
          tabs={tabs}
          activeTab={activeTab}
          onTabSelect={(id) => setActiveTab(id as TabType)}
        />
      </div>

      {/* --- B. LE MENU DESKTOP --- */}
      {/* Barre de navigation horizontale avec le menu déroulant (Dropdown) */}
      <div className="bg-white border-b print:hidden hidden md:block">
        <div className="container mx-auto px-6">
          <div className="flex gap-1">
            {tabs.slice(0, 2).map((tab) => {
              const Icon = tab.icon;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition ${activeTab === tab.id ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-900'}`}>
                  <Icon className="w-5 h-5" />{tab.label}
                </button>
              );
            })}

            <div className="relative group" onMouseEnter={() => setShowCandidatsDropdown(true)} onMouseLeave={() => setShowCandidatsDropdown(false)}>
              <button className={`flex items-center gap-2 px-6 py-4 font-medium transition ${['inscriptions', 'liste-eleves', 'contrats', 'releve-compte'].includes(activeTab) ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-900'}`}>
                <Users className="w-5 h-5" />Candidats
              </button>
              <div className={`absolute left-0 w-56 bg-white shadow-xl rounded-b-xl border border-gray-100 z-50 transition-all duration-200 ${showCandidatsDropdown ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'}`}>
                <button onClick={() => { setActiveTab('inscriptions'); setShowCandidatsDropdown(false); }} className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition">Inscriptions</button>
                <button onClick={() => { setActiveTab('liste-eleves'); setShowCandidatsDropdown(false); }} className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition">Liste des Élèves</button>
                <button onClick={() => { setActiveTab('contrats'); setShowCandidatsDropdown(false); }} className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition">Contrats</button>
                <button onClick={() => { setActiveTab('releve-compte'); setShowCandidatsDropdown(false); }} className="w-full text-left px-6 py-3 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition">Relevé Élève</button>
              </div>
            </div>

            {tabs.slice(2, 5).map((tab) => {
              const Icon = tab.icon;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition ${activeTab === tab.id ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-900'}`}>
                  <Icon className="w-5 h-5" />{tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* --- C. LA ZONE DE CONTENU CENTRAL (TABS) --- */}
      <div className="container mx-auto px-6 py-8">
        {/* Suspense affiche un spinner pendant le Lazy Loading d'un onglet */}
        <Suspense fallback={<div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div></div>}>
          {activeTab === 'dashboard' && stats && (
            <DashboardTab stats={stats} totalRevenu={totalRevenu} totalDepense={totalDepense} eleves={eleves} vehicules={vehicules} statusColor={statusColor} vehiculeStatusColor={vehiculeStatusColor} />
          )}
          {activeTab === 'planning' && <PlanningTab />}
          {activeTab === 'inscriptions' && (
            <InscriptionsTab 
              inscForm={inscForm} setInscForm={setInscForm} inscLoading={inscLoading} handleInscription={handleInscription} permisList={permisList} moniteurs={moniteurs} formateurs={formateurs} eleves={eleves}
              selectedEleveIdForDocs={selectedEleveIdForDocs} setSelectedEleveIdForDocs={setSelectedEleveIdForDocs} eleveDocuments={eleveDocuments} docUploading={docUploading} fetchDocuments={fetchDocuments}
              handleFileUpload={handleFileUpload} handleViewDoc={handleViewDoc} handleDownload={handleDownload} handleValiderDoc={handleValiderDoc} handleDeleteDocument={handleDeleteDocument} setSelectedDocToReject={setSelectedDocToReject} setShowRejectModal={setShowRejectModal}
            />
          )}
          {activeTab === 'liste-eleves' && (
            <ListeElevesTab 
              eleves={eleves} showArchivedEleves={showArchivedEleves} setShowArchivedEleves={setShowArchivedEleves} filterName={filterName} setFilterName={setFilterName} filterCin={filterCin} setFilterCin={setFilterCin}
              openEditEleve={openEditEleve} handleArchiveEleve={handleArchiveEleve} handleReactivateEleve={handleReactivateEleve} onViewReleve={(id) => { setReleveEleveId(String(id)); setActiveTab('releve-compte'); }} statusColor={statusColor}
            />
          )}
          {activeTab === 'contrats' && (
            <ContratsTab contrats={contrats} setShowAddContrat={setShowAddContrat} openEditContrat={openEditContrat} handleTerminate={handleTerminateContrat} handleArchive={handleArchiveContrat} />
          )}
          {activeTab === 'employes' && (
            <EmployesTab 
              moniteurs={moniteurs} formateurs={formateurs} secretaires={secretaires} showArchived={showArchived} setShowArchived={setShowArchived} setShowAddEmploye={setShowAddEmploye}
              setSelectedEmploye={setSelectedEmploye} setShowViewEmploye={setShowViewEmploye} setShowEditEmploye={setShowEditEmploye} setShowDeactivateEmploye={setShowDeactivateEmploye} handleReactivate={handleReactivateEmploye}
            />
          )}
          {activeTab === 'vehicules' && (
            <VehiculesTab vehicules={vehicules} setShowAddVehicule={setShowAddVehicule} setSelectedVehicule={setSelectedVehicule} setShowEditVehicule={setShowEditVehicule} setShowDeleteVehicule={setShowDeleteVehicule} vehiculeStatusColor={vehiculeStatusColor} />
          )}
          {activeTab === 'finances' && (
            <FinancesTab 
              activeFinanceTab={activeFinanceTab} setActiveFinanceTab={setActiveFinanceTab} totalRevenu={totalRevenu} totalDepense={totalDepense} paiements={paiements} depenses={depenses}
              setShowAddPaiement={setShowAddPaiement} setShowAddDepense={setShowAddDepense} handleDeleteDepense={handleDeleteDepense}
              onValiderPaiement={handleValiderPaiement}
            />
          )}
          {activeTab === 'releve-compte' && (
            <ReleveCompteTab eleves={eleves} contrats={contrats} paiements={paiements} depenses={depenses} releveEleveId={releveEleveId} setReleveEleveId={setReleveEleveId} releveContratId={releveContratId} setReleveContratId={setReleveContratId} />
          )}
        </Suspense>
      </div>

      {/* ========================================== */}
      {/* 6. LA ZONE DES MODALES (FENÊTRES CACHÉES)  */}
      {/* ========================================== */}
      {/* Ces composants sont toujours "là" dans le DOM, mais invisibles (isOpen=false). */}
      {/* Le parent leur passe les variables (props) et les fonctions (ex: onSuccess={loadData}) pour réagir. */}
      <AddEleveModal isOpen={showAddEleve} onClose={() => setShowAddEleve(false)} onSuccess={loadData} />
      <AddEmployeModal isOpen={showAddEmploye} onClose={() => setShowAddEmploye(false)} onSuccess={loadData} moniteurs={moniteurs} />
      <AddVehiculeModal isOpen={showAddVehicule} onClose={() => setShowAddVehicule(false)} onSuccess={loadData} />
      <EditVehiculeModal isOpen={showEditVehicule} onClose={() => setShowEditVehicule(false)} onSuccess={loadData} vehicule={selectedVehicule} />
      <ConfirmDeleteVehiculeModal isOpen={showDeleteVehicule} onClose={() => setShowDeleteVehicule(false)} onSuccess={loadData} vehicule={selectedVehicule} />
      <AddPaiementModal isOpen={showAddPaiement} onClose={() => setShowAddPaiement(false)} onSuccess={() => loadData(true)} eleves={eleves} contrats={contrats} />
      <AddDepenseModal isOpen={showAddDepense} onClose={() => setShowAddDepense(false)} onSuccess={() => loadData(true)} eleves={eleves} contrats={contrats} />
      <ViewEleveModal isOpen={showViewEleve} onClose={() => setShowViewEleve(false)} eleve={selectedEleve} />
      <EditEleveModal isOpen={showEditEleve} onClose={() => setShowEditEleve(false)} onSuccess={loadData} eleve={selectedEleve} />
      <ConfirmArchiveModal isOpen={showArchiveEleve} onClose={() => setShowArchiveEleve(false)} onSuccess={loadData} eleve={selectedEleve} />
      <ViewEmployeModal isOpen={showViewEmploye} onClose={() => setShowViewEmploye(false)} employe={selectedEmploye} />
      <EditEmployeModal isOpen={showEditEmploye} onClose={() => setShowEditEmploye(false)} onSuccess={loadData} employe={selectedEmploye} moniteurs={moniteurs} />
      <ConfirmDeactivateModal isOpen={showDeactivateEmploye} onClose={() => setShowDeactivateEmploye(false)} onSuccess={loadData} employe={selectedEmploye} />
      
      <AddContratModal 
        isOpen={showAddContrat} onClose={() => setShowAddContrat(false)} eleves={eleves} permisList={permisList} moniteurs={moniteurs} formateurs={formateurs}
        contratForm={contratForm} setContratForm={setContratForm} contratLoading={contratLoading} onSubmit={handleCreateContrat}
      />
      <EditContratModal 
        isOpen={showEditContrat} onClose={() => setShowEditContrat(false)} editingContrat={editingContrat} permisList={permisList} moniteurs={moniteurs} formateurs={formateurs}
        editContratForm={editContratForm} setEditContratForm={setEditContratForm} contratLoading={contratLoading} onSubmit={handleUpdateContrat}
      />
      <RejectDocModal isOpen={showRejectModal} onClose={() => setShowRejectModal(false)} rejectMotif={rejectMotif} setRejectMotif={setRejectMotif} onSubmit={handleRefuserDoc} />
    </div>
  );
}