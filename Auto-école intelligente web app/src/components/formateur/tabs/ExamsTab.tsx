import React from 'react';
import { Calendar, Clock, BookOpen, Plus, FileCheck, Check, X } from 'lucide-react';

interface ExamsTabProps {
  activeExamSection: 'global' | 'planifier' | 'resultats' | 'historique';
  mesExamensPlanifies: any[];
  mesEleves: any[];
  mesContrats: any[];
  creationContrats: any[];
  resultatContrats: any[];
  examState: any;
  setExamState: (state: any) => void;
  examResultState: any;
  setExamResultState: (state: any) => void;
  lastExam: any;
  lastExamResultat: any;
  examHistory: any[];
  loadingExam: boolean;
  handleEleveSelection: (id: number, type: 'creation' | 'resultat') => void;
  handlePlanifyExam: () => void;
  handleSaveResult: () => void;
  handleAnnulerExamen: (id: number) => void;
  handleModifierExamenClick: (ex: any) => void;
  historyEleveId: number | null;
  historyContratId: number | null;
  historyContrats: any[];
  fullExamHistory: any[];
  loadingHistory: boolean;
  handleHistoryEleveSelection: (id: number) => void;
  fetchFullHistory: (id: number) => void;
}

export function ExamsTab({
  activeExamSection,
  mesExamensPlanifies,
  mesEleves,
  mesContrats,
  creationContrats,
  resultatContrats,
  examState,
  setExamState,
  examResultState,
  setExamResultState,
  lastExam,
  lastExamResultat,
  examHistory,
  loadingExam,
  handleEleveSelection,
  handlePlanifyExam,
  handleSaveResult,
  handleAnnulerExamen,
  handleModifierExamenClick,
  historyEleveId,
  historyContratId,
  historyContrats,
  fullExamHistory,
  loadingHistory,
  handleHistoryEleveSelection,
  fetchFullHistory
}: ExamsTabProps) {
  return (
    <div className="space-y-10 animate-in fade-in duration-700 max-w-5xl mx-auto pb-20">
      {/* Liste Globale */}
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
                        {ex.heureExamen ? ex.heureExamen.substring(0, 5) : ''}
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
                        >
                          <Calendar className="w-4 h-4" />
                        </button>
                        {new Date(ex.dateExamen) > new Date() && (
                          <button
                            onClick={() => handleAnnulerExamen(ex.contratId)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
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
      )}

      {/* Planifier */}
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Liste des contrats EN_FORMATION */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">1. Sélectionner les Élèves (En Formation)</label>
                <div className="w-full h-48 overflow-y-auto bg-gray-50 border border-gray-100 rounded-2xl p-4 shadow-inner space-y-2">
                  {mesContrats.filter((c: any) => c.statut === 'EN_FORMATION').length === 0 ? (
                    <p className="text-sm text-gray-500 italic text-center py-4">Aucun élève en formation pour le moment.</p>
                  ) : (
                    mesContrats
                      .filter((c: any) => c.statut === 'EN_FORMATION')
                      .map((c: any) => {
                        const isChecked = examState.contratIds.includes(c.id);
                        return (
                          <label key={c.id} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${isChecked ? 'bg-orange-100/50 border border-orange-200' : 'hover:bg-white border border-transparent'}`}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                const newIds = e.target.checked 
                                  ? [...examState.contratIds, c.id]
                                  : examState.contratIds.filter((id: number) => id !== c.id);
                                setExamState({ ...examState, contratIds: newIds });
                              }}
                              className="w-5 h-5 rounded text-orange-500 focus:ring-orange-500 border-gray-300"
                            />
                            <div>
                              <p className="font-bold text-gray-900 text-sm">{c.eleveNom}</p>
                              <p className="text-xs text-gray-500">{c.numeroContrat} — {c.permisLibelle}</p>
                            </div>
                          </label>
                        );
                      })
                  )}
                </div>
              </div>

              {/* Date & Heure */}
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">2. Date</label>
                    <input
                      type="date"
                      value={examState.dateExamen}
                      onChange={(e) => setExamState({ ...examState, dateExamen: e.target.value })}
                      className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all font-medium text-gray-900 shadow-inner"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">3. Heure</label>
                    <input
                      type="time"
                      value={examState.heureExamen}
                      onChange={(e) => setExamState({ ...examState, heureExamen: e.target.value })}
                      className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all font-medium text-gray-900 shadow-inner"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">4. Centre d'examen</label>
                  <input
                    type="text"
                    value={examState.centreExamen || ''}
                    onChange={(e) => setExamState({ ...examState, centreExamen: e.target.value })}
                    className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all font-medium text-gray-900 shadow-inner"
                    placeholder="Ex: Centre Principal"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">5. Remarques</label>
                  <textarea
                    value={examState.remarques || ''}
                    onChange={(e) => setExamState({ ...examState, remarques: e.target.value })}
                    className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 transition-all font-medium text-gray-900 shadow-inner resize-none h-24"
                    placeholder="Notes optionnelles..."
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
                  onClick={handlePlanifyExam}
                  className="px-6 py-3 bg-orange-600 text-white rounded-xl font-bold text-xs hover:bg-orange-700 transition-all active:scale-[0.98] shadow-lg shadow-orange-100 uppercase tracking-wider"
                >
                  Planifier
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Résultats */}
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
                      onClick={handleSaveResult}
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

      {/* Historique */}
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
                            {ex.heureExamen ? ex.heureExamen.substring(0, 5) : ''}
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
  );
}
