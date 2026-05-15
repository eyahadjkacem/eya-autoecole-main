import React from 'react';
import { Calendar, Clock, MapPin, Plus, FileText, XCircle } from 'lucide-react';
import { ExamenResponse } from '../../../services/examenConduiteService';
import { ContratDTO } from '../../../services/contratService';

interface ExamsTabProps {
  activeExamTab: 'liste' | 'planifier' | 'resultats';
  plannedExams: ExamenResponse[];
  examHistory: ExamenResponse[];
  mesContrats: ContratDTO[];
  selectedHistoryContrat: number;
  setSelectedHistoryContrat: (id: number) => void;
  examForm: any;
  setExamForm: (form: any) => void;
  handlePlanifyExam: (e: React.FormEvent) => void;
  handleCancelExam: (id: number) => void;
  resultForm: any;
  setResultForm: (form: any) => void;
  handleSaveResult: (e: React.FormEvent) => void;
  setShowEditExamModal: (show: boolean) => void;
  setExamToEdit: (exam: ExamenResponse) => void;
  loadHistory: (contratId: number) => void;
}

export function ExamsTab({
  activeExamTab,
  plannedExams,
  examHistory,
  mesContrats,
  selectedHistoryContrat,
  setSelectedHistoryContrat,
  examForm,
  setExamForm,
  handlePlanifyExam,
  handleCancelExam,
  resultForm,
  setResultForm,
  handleSaveResult,
  setShowEditExamModal,
  setExamToEdit,
  loadHistory
}: ExamsTabProps) {
  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">
            {activeExamTab === 'liste' && "Liste des Examens"}
            {activeExamTab === 'planifier' && "Planification d'Examen"}
            {activeExamTab === 'resultats' && "Résultats & Historique"}
          </h2>
          <div className="h-1 w-8 bg-green-600 rounded-full mt-1" />
        </div>
      </div>

      {activeExamTab === 'liste' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-orange-50 px-8 py-5 border-b border-orange-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-xl">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-orange-900">Tous les Examens Planifiés</h3>
                <p className="text-sm text-orange-700">Vue d'ensemble de vos élèves pour les prochains jours</p>
              </div>
            </div>
            <span className="bg-orange-200 text-orange-800 text-xs font-bold px-3 py-1 rounded-full">
              {plannedExams.length} EN ATTENTE
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-8 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Élève</th>
                  <th className="px-8 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date & Heure</th>
                  <th className="px-8 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-8 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Centre d'examen</th>
                  <th className="px-8 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {plannedExams.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-16 text-center text-gray-500 italic font-medium">
                      Aucun examen planifié actuellement.
                    </td>
                  </tr>
                ) : (
                  plannedExams.map((ex) => (
                    <tr key={ex.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600 font-bold">
                            {ex.eleveNom.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{ex.eleveNom}</p>
                            <p className="text-xs text-gray-500 font-medium">{ex.contratNumero}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <p className="font-bold text-gray-900">{ex.dateExamen}</p>
                        <p className="text-xs text-gray-500 font-medium">{ex.heureExamen}</p>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider ${ex.type === 'PARC' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                          {ex.type}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2 text-gray-600 text-sm font-medium">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          {ex.centreExamen}
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => {
                              setExamToEdit(ex);
                              setShowEditExamModal(true);
                            }}
                            className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                            title="Modifier la date"
                          >
                            <Calendar className="w-5 h-5" />
                          </button>
                          {new Date(`${ex.dateExamen}T${ex.heureExamen}`) > new Date() && (
                            <button
                              onClick={() => handleCancelExam(ex.id)}
                              className="p-2.5 text-red-600 hover:bg-red-50 rounded-xl transition-all"
                              title="Annuler"
                            >
                              <XCircle className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeExamTab === 'planifier' && (
        <div className="max-w-3xl mx-auto w-full">
          <div id="planning-form" className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/30">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-orange-600 rounded-2xl shadow-lg shadow-orange-100">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Planifier un Examen</h3>
                  <p className="text-sm text-gray-500">Programmer une nouvelle date de passage</p>
                </div>
              </div>

              <div className="flex bg-gray-100 p-1.5 rounded-xl border border-gray-200 shadow-inner">
                <button
                  onClick={() => setExamForm({ ...examForm, type: 'PARC' })}
                  className={`px-5 py-2 text-xs font-bold rounded-lg transition-all duration-300 ${examForm.type === 'PARC' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  PARK
                </button>
                <button
                  onClick={() => setExamForm({ ...examForm, type: 'CONDUITE' })}
                  className={`px-5 py-2 text-xs font-bold rounded-lg transition-all duration-300 ${examForm.type === 'CONDUITE' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  CIRCU
                </button>
              </div>
            </div>

            <form className="p-8 space-y-8" onSubmit={handlePlanifyExam}>
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">1. Choisir l'élève / Contrat</label>
                  <select
                    value={examForm.contratId}
                    onChange={(e) => setExamForm({ ...examForm, contratId: parseInt(e.target.value) })}
                    className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none transition-all font-medium text-gray-900 shadow-inner"
                  >
                    <option value="0">Sélectionner un contrat actif...</option>
                    {mesContrats.map(c => (
                      <option key={c.id} value={c.id}>{c.eleveNom} — {c.numeroContrat}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">2. Date de l'examen</label>
                    <input
                      type="date"
                      value={examForm.dateExamen}
                      onChange={(e) => setExamForm({ ...examForm, dateExamen: e.target.value })}
                      className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none transition-all font-medium text-gray-900 shadow-inner"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">3. Heure</label>
                    <input
                      type="time"
                      value={examForm.heureExamen}
                      onChange={(e) => setExamForm({ ...examForm, heureExamen: e.target.value })}
                      className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none transition-all font-medium text-gray-900 shadow-inner"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">4. Centre d'examen</label>
                  <input
                    type="text"
                    value={examForm.centreExamen}
                    onChange={(e) => setExamForm({ ...examForm, centreExamen: e.target.value })}
                    placeholder="Ex: Ariana Route de la Marsa..."
                    className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none transition-all font-medium text-gray-900 shadow-inner"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-orange-600 text-white rounded-2xl font-bold shadow-xl shadow-orange-100 hover:bg-orange-700 transition-all transform active:scale-95"
              >
                PLANIFIER MAINTENANT
              </button>
            </form>
          </div>
        </div>
      )}

      {activeExamTab === 'resultats' && (
        <div className="max-w-3xl mx-auto w-full space-y-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-8 border-b border-gray-100 flex items-center gap-4 bg-gray-50/30">
              <div className="p-3 bg-gray-900 rounded-2xl shadow-lg shadow-gray-200">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Saisie des Résultats</h3>
                <p className="text-sm text-gray-500">Enregistrer l'issue des examens passés</p>
              </div>
            </div>

            <form className="p-8 space-y-8" onSubmit={handleSaveResult}>
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Choisir l'examen à noter</label>
                  <select
                    value={resultForm.examenId}
                    onChange={(e) => setResultForm({ ...resultForm, examenId: parseInt(e.target.value) })}
                    className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-gray-900 outline-none transition-all font-medium text-gray-900 shadow-inner"
                  >
                    <option value="0">Sélectionner un examen en attente...</option>
                    {plannedExams.map(ex => (
                      <option key={ex.id} value={ex.id}>{ex.eleveNom} — {ex.type} ({ex.dateExamen})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setResultForm({ ...resultForm, resultat: 'REUSSI' })}
                    className={`py-4 rounded-2xl font-bold border-2 transition-all duration-300 ${resultForm.resultat === 'REUSSI' ? 'bg-green-50 border-green-500 text-green-700 shadow-inner' : 'bg-white border-gray-50 text-gray-300 hover:border-gray-200'}`}
                  >
                    RÉUSSI
                  </button>
                  <button
                    type="button"
                    onClick={() => setResultForm({ ...resultForm, resultat: 'ECHOUE' })}
                    className={`py-4 rounded-2xl font-bold border-2 transition-all duration-300 ${resultForm.resultat === 'ECHOUE' ? 'bg-red-50 border-red-500 text-red-700 shadow-inner' : 'bg-white border-gray-50 text-gray-300 hover:border-gray-200'}`}
                  >
                    ÉCHOUÉ
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Observations (Optionnel)</label>
                  <textarea
                    rows={3}
                    value={resultForm.commentaires}
                    onChange={(e) => setResultForm({ ...resultForm, commentaires: e.target.value })}
                    placeholder="Performance, points à améliorer..."
                    className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-gray-900 outline-none transition-all font-medium text-gray-900 shadow-inner"
                  ></textarea>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all shadow-xl shadow-gray-100 transform active:scale-95"
              >
                VALIDER LE RÉSULTAT
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-8 border-b border-gray-100 flex items-center gap-4 bg-gray-50/30">
              <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-100">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Historique Complet</h3>
                <p className="text-sm text-gray-500">Parcourir tous les passages passés d'un contrat</p>
              </div>
            </div>

            <div className="p-8">
              <div className="max-w-md mb-8">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Rechercher par Contrat</label>
                <select
                  value={selectedHistoryContrat}
                  onChange={(e) => {
                    const id = parseInt(e.target.value);
                    setSelectedHistoryContrat(id);
                    if (id) loadHistory(id);
                  }}
                  className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-gray-900 shadow-inner"
                >
                  <option value="0">Sélectionner un contrat...</option>
                  {mesContrats.map(c => (
                    <option key={c.id} value={c.id}>{c.eleveNom} — {c.numeroContrat}</option>
                  ))}
                </select>
              </div>

              <div className="border border-gray-50 rounded-[1.5rem] overflow-hidden shadow-inner">
                <table className="w-full">
                  <thead className="bg-gray-50/50">
                    <tr>
                      <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Type</th>
                      <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Date & Heure</th>
                      <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Centre</th>
                      <th className="px-8 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Résultat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {!selectedHistoryContrat ? (
                      <tr>
                        <td colSpan={4} className="px-8 py-12 text-center text-gray-400 font-medium italic">
                          Sélectionnez un contrat pour afficher ses données.
                        </td>
                      </tr>
                    ) : examHistory.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-8 py-12 text-center text-gray-400 font-medium italic">
                          Aucun examen trouvé pour ce contrat.
                        </td>
                      </tr>
                    ) : (
                      examHistory.map((ex) => (
                        <tr key={ex.id} className="hover:bg-gray-50/30 transition-colors">
                          <td className="px-8 py-5">
                            <span className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest ${ex.type === 'PARC' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                              {ex.type}
                            </span>
                          </td>
                          <td className="px-8 py-5">
                            <p className="font-bold text-gray-900">{ex.dateExamen}</p>
                            <p className="text-xs text-gray-500 font-medium">{ex.heureExamen}</p>
                          </td>
                          <td className="px-8 py-5 text-sm font-medium text-gray-600">
                            {ex.centreExamen}
                          </td>
                          <td className="px-8 py-5 text-center">
                            <span className={`px-4 py-1.5 rounded-full text-[11px] font-bold tracking-tight shadow-sm ${ex.statut === 'REUSSI' ? 'bg-green-100 text-green-700' :
                                ex.statut === 'ECHOUE' ? 'bg-red-100 text-red-700' :
                                  'bg-gray-100 text-gray-700'
                              }`}>
                              {ex.statut}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
