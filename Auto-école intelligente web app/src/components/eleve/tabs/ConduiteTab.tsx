import React from 'react';
import { Send, Plus, Clock, MapPin, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { WeeklySchedule } from '../../shared/WeeklySchedule';
import { MobileWeeklySchedule } from '../../mobile/MobileWeeklySchedule';
import { ContratDTO } from '../../../services/contratService';
import { DemandeSeanceDTO } from '../../../services/demandeSeanceService';

interface ConduiteTabProps {
  contrat: ContratDTO | null;
  activeSubTab: 'planning' | 'liste';
  setActiveSubTab: (tab: 'planning' | 'liste') => void;
  demandes: DemandeSeanceDTO[];
  modifiedCount: number;
  fetchCoachPlanning: (weekStart: string) => Promise<any>;
  handleSlotClick: (date: string, time: string) => void;
  setShowRequestModal: (show: boolean) => void;
  handleAccepterProposition: (id: number) => Promise<void>;
  handleRefuserProposition: (id: number) => Promise<void>;
  handleAnnulerDemande: (id: number) => Promise<void>;
  refreshTrigger: number;
}

const statusBadge = (s: string) => {
  switch (s) {
    case 'EN_ATTENTE': return 'bg-yellow-100 text-yellow-700';
    case 'APPROUVEE': case 'VALIDEE': return 'bg-green-100 text-green-700';
    case 'MODIFIEE': return 'bg-blue-100 text-blue-700';
    case 'ACCEPTEE_PAR_ELEVE': return 'bg-emerald-100 text-emerald-700';
    case 'REFUSEE': return 'bg-red-100 text-red-700';
    case 'ANNULEE_PAR_ELEVE': return 'bg-gray-100 text-gray-500';
    default: return 'bg-gray-100 text-gray-700';
  }
};

const statusLabel = (s: string) => {
  switch (s) {
    case 'EN_ATTENTE': return 'En attente';
    case 'APPROUVEE': case 'VALIDEE': return 'Approuvée';
    case 'MODIFIEE': return 'Modifiée par moniteur';
    case 'ACCEPTEE_PAR_ELEVE': return 'Acceptée';
    case 'REFUSEE': return 'Refusée';
    case 'ANNULEE_PAR_ELEVE': return 'Annulée';
    default: return s;
  }
};

export const ConduiteTab: React.FC<ConduiteTabProps> = ({
  contrat,
  activeSubTab,
  setActiveSubTab,
  demandes,
  modifiedCount,
  fetchCoachPlanning,
  handleSlotClick,
  setShowRequestModal,
  handleAccepterProposition,
  handleRefuserProposition,
  handleAnnulerDemande,
  refreshTrigger
}) => {
  if (!contrat) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-yellow-800">
        Vous n'avez pas de contrat actif. Contactez la secrétaire pour vous inscrire.
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      <div className="bg-white rounded-xl shadow-md p-4 mb-4 border border-cyan-100 bg-gradient-to-r from-white to-cyan-50/30 sticky top-[72px] z-30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col md:flex-row md:items-center gap-4 flex-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center shadow-sm">
                <Send className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-base font-bold text-gray-900 leading-tight">Demander une séance</h2>
            </div>

            <div className="flex bg-gray-100/80 p-1 rounded-lg w-full sm:w-fit overflow-x-auto scrollbar-hide">
              <button
                onClick={() => setActiveSubTab('planning')}
                className={`flex-1 sm:flex-none px-3 py-1.5 rounded-md text-[11px] font-bold transition whitespace-nowrap ${activeSubTab === 'planning' ? 'bg-white text-cyan-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Planning & Demande
              </button>
              <button
                onClick={() => setActiveSubTab('liste')}
                className={`flex-1 sm:flex-none px-3 py-1.5 rounded-md text-[11px] font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap ${activeSubTab === 'liste' ? 'bg-white text-cyan-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Mes Demandes
                {demandes.length > 0 && (
                  <span className="bg-cyan-100 text-cyan-600 px-1.5 py-0.5 rounded-full text-[10px]">{demandes.length}</span>
                )}
              </button>
            </div>
          </div>

          {activeSubTab === 'planning' && (
            <button
              onClick={() => setShowRequestModal(true)}
              className="flex items-center justify-center gap-2 bg-cyan-600 text-white px-6 py-3 rounded-xl hover:bg-cyan-700 transition-all font-bold text-sm shadow-lg shadow-cyan-200/50 active:scale-95"
            >
              <Plus className="w-5 h-5" />
              <span>Nouveau créneau</span>
            </button>
          )}
        </div>
      </div>

      {activeSubTab === 'planning' ? (
        <>
          <div className="mb-2 px-1">
            <p className="text-xs text-gray-500 italic">Cliquez sur un créneau libre dans le planning de votre moniteur pour proposer une séance.</p>
          </div>

          <div className="hidden md:block">
            <WeeklySchedule
              fetchEvents={fetchCoachPlanning}
              onSlotClick={handleSlotClick}
              refreshTrigger={refreshTrigger}
              title={`Planning de ${contrat.moniteurNom}`}
            />
          </div>
          <div className="md:hidden">
            <MobileWeeklySchedule
              fetchEvents={fetchCoachPlanning}
              onSlotClick={handleSlotClick}
              refreshTrigger={refreshTrigger}
              title={`Planning de ${contrat.moniteurNom}`}
            />
          </div>
        </>
      ) : (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {/* Propositions du moniteur en attente de réponse */}
          {modifiedCount > 0 && (
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5 ml-1">
                <Clock className="w-3.5 h-3.5" />
                Propositions du moniteur ({modifiedCount})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {demandes.filter(d => d.statut === 'MODIFIEE').map(d => (
                  <div key={d.id} className="bg-white border-l-4 border-blue-500 rounded-xl p-3 shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="text-[10px] font-bold text-blue-500 uppercase">Proposition reçue</div>
                        <div className="text-sm font-bold text-gray-900 mt-0.5">
                          {new Date(d.dateSeanceDemandee).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                          {' à '}{new Date(d.dateSeanceDemandee).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        {d.lieuRendezVous && (
                          <div className="text-[10px] text-gray-500 flex items-center gap-1 mt-1 font-medium">
                            <MapPin className="w-3 h-3" /> {d.lieuRendezVous}
                          </div>
                        )}
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${statusBadge(d.statut)}`}>
                        {statusLabel(d.statut)}
                      </span>
                    </div>

                    {d.commentaire && (
                      <div className="text-[11px] text-gray-600 bg-gray-50 p-2 rounded-lg mb-3 italic">
                        "{d.commentaire}"
                      </div>
                    )}

                    <div className="flex gap-2 border-t border-gray-100 pt-2 mt-auto">
                      <button
                        onClick={() => handleAccepterProposition(d.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 text-green-600 hover:text-green-700 hover:bg-green-50 py-1 rounded-lg transition font-bold text-[11px]"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        Accepter
                      </button>
                      <button
                        onClick={() => handleRefuserProposition(d.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 text-red-500 hover:text-red-600 hover:bg-red-50 py-1 rounded-lg transition font-bold text-[11px]"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Refuser
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mes demandes en attente */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 ml-1">
              <Send className="w-3.5 h-3.5" />
              Mes demandes en attente
            </h4>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-50 overflow-hidden">
              {demandes.filter(d => d.statut === 'EN_ATTENTE').map(d => (
                <div key={d.id} className="p-3 hover:bg-gray-50/50 transition flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-yellow-50 text-yellow-600 flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-gray-800">
                        {new Date(d.dateSeanceDemandee).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                        {' à '}{new Date(d.dateSeanceDemandee).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        {d.lieuRendezVous && (
                          <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                            <MapPin className="w-2.5 h-2.5" /> {d.lieuRendezVous}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-yellow-50 text-yellow-600 border border-yellow-100">
                      En attente
                    </span>
                    <button
                      onClick={() => handleAnnulerDemande(d.id)}
                      className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                      title="Annuler"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {demandes.filter(d => d.statut === 'EN_ATTENTE').length === 0 && (
                <div className="p-6 text-center text-gray-400 text-xs italic">
                  Aucune demande en attente
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
