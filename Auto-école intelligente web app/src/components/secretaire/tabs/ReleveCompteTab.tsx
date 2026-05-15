import React from 'react';
import { Users, FileStack, Printer } from 'lucide-react';
import { EleveDTO } from '../../../services/eleveService';
import { ContratDTO } from '../../../services/contratService';
import { PaiementDTO } from '../../../services/paiementService';
import { DepenseDTO } from '../../../services/depenseService';

interface ReleveCompteTabProps {
  eleves: EleveDTO[];
  contrats: ContratDTO[];
  paiements: PaiementDTO[];
  depenses: DepenseDTO[];
  releveEleveId: string;
  setReleveEleveId: (id: string) => void;
  releveContratId: string;
  setReleveContratId: (id: string) => void;
}

export function ReleveCompteTab({
  eleves, contrats, paiements, depenses,
  releveEleveId, setReleveEleveId,
  releveContratId, setReleveContratId
}: ReleveCompteTabProps) {
  
  const selectedContrat = contrats.find(c => String(c.id) === releveContratId);

  // Historique consolidé
  const historiqueGlobal = selectedContrat ? [
    ...paiements
      .filter(p => String(p.contratId) === releveContratId && p.statut === 'VALIDE')
      .map(p => ({
        id: `p_${p.id}`,
        date: p.datePaiement,
        type: 'PAIEMENT',
        montant: p.montant,
        modePaiement: p.modePaiement,
        description: `Paiement - Reçu N°${p.numeroRecu || '-'}`,
        timestamp: new Date(p.datePaiement).getTime()
      })),
    ...depenses
      .filter(d => d.type === 'REMBOURSEMENT' && String(d.contratId) === releveContratId)
      .map(d => ({
        id: `d_${d.id}`,
        date: d.dateDepense,
        type: 'REMBOURSEMENT',
        montant: d.montant,
        modePaiement: d.modePaiement,
        description: d.description || 'Remboursement',
        timestamp: new Date(d.dateDepense).getTime()
      }))
  ].sort((a, b) => b.timestamp - a.timestamp) : [];

  const sortedSessions = selectedContrat?.historiqueSeances 
    ? [...selectedContrat.historiqueSeances].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    : [];

  return (
    <div className="animate-in fade-in duration-500">
      <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-2 print:hidden">Relevé de Compte Élève</h2>
      <div className="h-1.5 w-12 bg-purple-600 rounded-full mb-8 print:hidden"></div>

      {/* Filtres */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8 flex flex-col md:flex-row gap-6 print:hidden">
        <div className="flex-1">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Sélectionner un Élève</label>
          <div className="relative">
            <Users className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
            <select
              value={releveEleveId}
              onChange={(e) => {
                setReleveEleveId(e.target.value);
                setReleveContratId('');
              }}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition-all font-medium"
            >
              <option value="">Choisir un élève...</option>
              {eleves.map(el => (
                <option key={el.id} value={el.id}>{el.prenom} {el.nom} ({el.cin})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex-1">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Sélectionner un Contrat</label>
          <div className="relative">
            <FileStack className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
            <select
              disabled={!releveEleveId}
              value={releveContratId}
              onChange={(e) => setReleveContratId(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition-all font-medium disabled:opacity-50"
            >
              <option value="">{!releveEleveId ? "Sélectionnez d'abord un élève" : "Choisir un contrat..."}</option>
              {contrats
                .filter(c => String(c.eleveId) === releveEleveId)
                .map(c => (
                  <option key={c.id} value={c.id}>Contrat {c.numeroContrat} - {c.permisLibelle}</option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {/* Contenu du relevé */}
      {selectedContrat && (
        <div className="space-y-8 animate-in slide-in-from-bottom duration-300">
          {/* Vue Impression Simplifiée */}
          <div className="hidden print:block mb-8 text-black">
            <div className="border-b-2 border-black pb-4 mb-6">
              <h1 className="text-2xl font-bold uppercase tracking-wider mb-2">Relevé de Compte Élève</h1>
              <div className="text-sm">
                <p><strong>Élève :</strong> {selectedContrat.eleveNom}</p>
                <p><strong>Contrat :</strong> {selectedContrat.numeroContrat} - {selectedContrat.permisLibelle}</p>
                <p><strong>Date d'édition :</strong> {new Date().toLocaleDateString()}</p>
              </div>
            </div>
            
            <div className="space-y-6 text-sm">
              <div>
                <h4 className="font-bold text-lg mb-2 underline">Résumé Pédagogique :</h4>
                <ul className="list-disc pl-5 space-y-2">
                  <li><strong>Séances de conduite effectuées :</strong> {selectedContrat.nbSeancesConduite}</li>
                  {selectedContrat.nbSeancesConduiteAbsent && selectedContrat.nbSeancesConduiteAbsent > 0 ? (
                    <li className="text-red-600">
                      <strong>Séances de conduite absentes :</strong> {selectedContrat.nbSeancesConduiteAbsent}
                      {selectedContrat.datesAbsencesConduite?.length ? ` (Dates : ${selectedContrat.datesAbsencesConduite.join(', ')})` : ''}
                    </li>
                  ) : null}
                  <li><strong>Séances de code effectuées :</strong> {selectedContrat.nbSeancesCode}</li>
                  {selectedContrat.nbSeancesCodeAbsent && selectedContrat.nbSeancesCodeAbsent > 0 ? (
                    <li className="text-red-600">
                      <strong>Séances de code absentes :</strong> {selectedContrat.nbSeancesCodeAbsent}
                      {selectedContrat.datesAbsencesCode?.length ? ` (Dates : ${selectedContrat.datesAbsencesCode.join(', ')})` : ''}
                    </li>
                  ) : null}
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-lg mb-2 underline">Résumé Financier :</h4>
                <ul className="list-disc pl-5 space-y-2">
                  <li><strong>Total Consommé :</strong> {selectedContrat.montantTotal?.toLocaleString()} TND</li>
                  <li>
                    <strong>Solde actuel :</strong> {selectedContrat.solde < 0 ? 'Dette de ' : 'Avance de '}
                    <strong>{Math.abs(selectedContrat.solde || 0).toLocaleString()} TND</strong>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-lg mb-2 underline">Historique des Séances :</h4>
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-100 text-left">
                      <th className="border border-gray-300 px-2 py-1">Date</th>
                      <th className="border border-gray-300 px-2 py-1">Type</th>
                      <th className="border border-gray-300 px-2 py-1">Statut Présence</th>
                      <th className="border border-gray-300 px-2 py-1">État Séance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedSessions.map((s, idx) => (
                      <tr key={idx}>
                        <td className="border border-gray-300 px-2 py-1">{s.date}</td>
                        <td className="border border-gray-300 px-2 py-1 font-bold">{s.type}</td>
                        <td className={`border border-gray-300 px-2 py-1 font-bold ${s.statutPresence === 'ABSENT' ? 'text-red-600' : s.statutPresence === 'PRESENT' ? 'text-green-600' : 'text-gray-600'}`}>
                          {s.statutPresence}
                        </td>
                        <td className="border border-gray-300 px-2 py-1 text-xs">{s.statutSeance}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center mb-4 print:hidden">
            <h3 className="text-xl font-bold text-gray-900">Résumé Financier et Pédagogique</h3>
            <button 
              onClick={() => window.print()} 
              className="flex items-center gap-2 bg-gray-900 text-white px-5 py-2.5 rounded-xl hover:bg-gray-800 transition font-bold shadow-md"
            >
              <Printer className="w-4 h-4" />
              Imprimer le Relevé (PDF)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 print:hidden">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Séances Conduite</p>
              <div className="flex flex-col">
                <div className="flex justify-between items-end mb-2">
                  <p className="text-3xl font-black text-gray-900">{selectedContrat.nbSeancesConduite}</p>
                  <p className="text-sm font-medium text-red-500 mb-1">{selectedContrat.nbSeancesConduiteAbsent} abs.</p>
                </div>
                {selectedContrat.datesAbsencesConduite?.map((date, idx) => (
                  <span key={idx} className="px-2 py-0.5 bg-red-50 text-red-600 text-[10px] rounded font-medium border border-red-100 w-fit">{date}</span>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Séances Code</p>
              <div className="flex flex-col">
                <div className="flex justify-between items-end mb-2">
                  <p className="text-3xl font-black text-gray-900">{selectedContrat.nbSeancesCode}</p>
                  <p className="text-sm font-medium text-red-500 mb-1">{selectedContrat.nbSeancesCodeAbsent} abs.</p>
                </div>
                {selectedContrat.datesAbsencesCode?.map((date, idx) => (
                  <span key={idx} className="px-2 py-0.5 bg-red-50 text-red-600 text-[10px] rounded font-medium border border-red-100 w-fit">{date}</span>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Total Consommé</p>
              <p className="text-3xl font-black text-gray-900">{selectedContrat.montantTotal?.toLocaleString()} TND</p>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                {selectedContrat.solde < 0 ? 'Dette' : 'Avance'}
              </p>
              <p className={`text-3xl font-black ${selectedContrat.solde < 0 ? 'text-red-600' : 'text-green-600'}`}>
                {Math.abs(selectedContrat.solde || 0).toLocaleString()} TND
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden print:shadow-none print:border-none print:overflow-visible print:rounded-none">
            <div className="px-8 py-6 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Historique des Règlements</h3>
            </div>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50/50 border-b border-gray-100">
                  <tr>
                    <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Date</th>
                    <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Opération</th>
                    <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Description</th>
                    <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Mode</th>
                    <th className="px-8 py-5 text-right text-xs font-bold text-gray-400 uppercase tracking-widest">Montant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {historiqueGlobal.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-8 py-5 text-sm font-bold text-gray-600">{item.date}</td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest ${item.type === 'PAIEMENT' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {item.type}
                        </span>
                      </td>
                      <td className="px-8 py-5 font-medium text-gray-900">{item.description}</td>
                      <td className="px-8 py-5 text-sm text-gray-600 font-medium">{item.modePaiement}</td>
                      <td className="px-8 py-5 text-right">
                        <span className={`font-black ${item.type === 'PAIEMENT' ? 'text-green-600' : 'text-red-600'}`}>
                          {item.type === 'PAIEMENT' ? '+' : '-'}{item.montant?.toLocaleString()} TND
                        </span>
                      </td>
                    </tr>
                  ))}
                  {historiqueGlobal.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-8 py-10 text-center text-gray-500 italic">Aucun règlement enregistré</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile History View */}
            <div className="md:hidden divide-y divide-gray-100">
              {historiqueGlobal.map((item) => (
                <div key={item.id} className="p-6 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{item.date}</p>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold tracking-widest ${item.type === 'PAIEMENT' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {item.type}
                      </span>
                    </div>
                    <span className={`text-lg font-black ${item.type === 'PAIEMENT' ? 'text-green-600' : 'text-red-600'}`}>
                      {item.type === 'PAIEMENT' ? '+' : '-'}{item.montant?.toLocaleString()} TND
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{item.description}</p>
                  <p className="text-xs text-gray-500 font-medium">Mode: {item.modePaiement}</p>
                </div>
              ))}
              {historiqueGlobal.length === 0 && (
                <p className="p-8 text-center text-gray-500 italic">Aucun règlement enregistré</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden print:hidden">
            <div className="px-8 py-6 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Historique des Séances</h3>
            </div>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50/50 border-b border-gray-100">
                  <tr>
                    <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Date</th>
                    <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Type</th>
                    <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Présence</th>
                    <th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {sortedSessions.map((s, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-8 py-5 text-sm font-bold text-gray-600">{s.date}</td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest ${s.type === 'CONDUITE' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                          {s.type}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`font-black ${s.statutPresence === 'PRESENT' ? 'text-green-600' : s.statutPresence === 'ABSENT' ? 'text-red-600' : 'text-gray-400'}`}>
                          {s.statutPresence}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right text-xs font-medium text-gray-500 uppercase">
                        {s.statutSeance}
                      </td>
                    </tr>
                  ))}
                  {sortedSessions.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-8 py-10 text-center text-gray-500 italic">Aucune séance enregistrée</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Sessions View */}
            <div className="md:hidden divide-y divide-gray-100">
              {sortedSessions.map((s, idx) => (
                <div key={idx} className="p-6 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{s.date}</p>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold tracking-widest ${s.type === 'CONDUITE' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                        {s.type}
                      </span>
                    </div>
                    <span className={`font-black ${s.statutPresence === 'PRESENT' ? 'text-green-600' : s.statutPresence === 'ABSENT' ? 'text-red-600' : 'text-gray-400'}`}>
                      {s.statutPresence}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500 uppercase font-medium">Statut:</span>
                    <span className="text-xs font-bold text-gray-700 uppercase">{s.statutSeance}</span>
                  </div>
                </div>
              ))}
              {sortedSessions.length === 0 && (
                <p className="p-8 text-center text-gray-500 italic">Aucune séance enregistrée</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
