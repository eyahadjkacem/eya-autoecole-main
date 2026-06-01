import React from 'react';
import { Download } from 'lucide-react';
import { EleveDTO } from '../../../services/eleveService';
import { ContratDTO } from '../../../services/contratService';
import { PaiementDTO } from '../../../services/paiementService';
import { MobilePaiementCard } from '../../mobile/MobileFinanceCard';
import { printReceipt } from '../../../utils/printUtils';

interface PaiementsTabProps {
  eleves: EleveDTO[];
  eleveContrats: ContratDTO[];
  paiements: PaiementDTO[];
  paiForm: any;
  setPaiForm: (form: any) => void;
  paiLoading: boolean;
  handlePaiement: (e: React.FormEvent) => void;
  onValiderPaiement: (id: number) => void;
}

export function PaiementsTab({
  eleves, eleveContrats, paiements, paiForm, setPaiForm, paiLoading, handlePaiement, onValiderPaiement
}: PaiementsTabProps) {
  const inp = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 transition-all duration-300 outline-none text-gray-700 placeholder-gray-400 shadow-sm";

  return (
    <div className="animate-in fade-in duration-500">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Enregistrer un Paiement</h2>
      <div className="bg-white rounded-xl shadow-lg p-8 mb-8 border border-gray-100">
        <form onSubmit={handlePaiement} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Élève *</label>
              <select required value={paiForm.eleveId} onChange={e => setPaiForm((p: any) => ({ ...p, eleveId: e.target.value, contratId: '' }))} className={inp}>
                <option value="">Sélectionner...</option>
                {eleves.map(el => <option key={el.id} value={el.id}>{el.prenom} {el.nom} (CIN: {el.cin})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Contrat *</label>
              <select 
                required 
                disabled={!paiForm.eleveId}
                value={paiForm.contratId} 
                onChange={e => setPaiForm((p: any) => ({ ...p, contratId: e.target.value }))} 
                className={`${inp} ${!paiForm.eleveId ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              >
                <option value="">
                  {!paiForm.eleveId ? 'Choisir un élève d\'abord...' : 
                   eleveContrats.length === 0 ? 'Aucun contrat actif trouvé' : 'Sélectionner un contrat...'}
                </option>
                {eleveContrats.map(c => {
                  const balance = c.solde || 0;
                  return (
                    <option key={c.id} value={c.id}>
                      {c.numeroContrat} — {c.permisLibelle} ({
                        balance < 0 ? `Dette: ${Math.abs(balance).toLocaleString()} TND` : 
                        balance > 0 ? `Avance: ${balance.toLocaleString()} TND` : 
                        'Réglé'
                      })
                    </option>
                  );
                })}
              </select>
              {paiForm.eleveId && eleveContrats.length === 0 && (
                <p className="mt-1 text-xs text-red-500 font-medium">Cet élève n'a aucun contrat actif.</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Montant (TND) *</label>
              <input type="number" step="0.001" required value={paiForm.montant} onChange={e => setPaiForm((p: any) => ({ ...p, montant: e.target.value }))} className={inp} placeholder="500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mode de Paiement</label>
              <select value={paiForm.modePaiement} onChange={e => setPaiForm((p: any) => ({ ...p, modePaiement: e.target.value }))} className={inp}>
                <option value="ESPECES">Espèces</option>
                <option value="CARTE">Carte</option>
                <option value="VIREMENT">Virement</option>
                <option value="CHEQUE">Chèque</option>
              </select>
            </div>
            {paiForm.modePaiement === 'CHEQUE' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Statut du Chèque *</label>
                <select value={paiForm.statut || 'VALIDE'} onChange={e => setPaiForm((p: any) => ({ ...p, statut: e.target.value }))} className={inp}>
                  <option value="VALIDE">Encaissé (Validé)</option>
                  <option value="EN_ATTENTE">En attente (Non Encaissé)</option>
                </select>
              </div>
            )}
          </div>
          <button type="submit" disabled={paiLoading} className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition font-medium disabled:opacity-50 shadow-md">
            {paiLoading ? 'Enregistrement...' : 'Enregistrer Paiement'}
          </button>
        </form>
      </div>

      <h3 className="text-xl font-bold text-gray-900 mb-4">Historique des Paiements</h3>
      <div className="hidden md:block bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">N° Reçu</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Élève</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Date</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Montant</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Mode</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Statut</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {paiements.map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">{p.numeroRecu}</td>
                <td className="px-6 py-4">
                  <p className="text-sm text-gray-900">{p.eleveNom}</p>
                  <p className="text-xs text-gray-500">{p.contratNumero}</p>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{p.datePaiement}</td>
                <td className="px-6 py-4 font-medium text-green-600">{p.montant?.toLocaleString()} TND</td>
                <td className="px-6 py-4 text-sm text-gray-900 capitalize">{p.modePaiement}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${p.statut === 'EN_ATTENTE' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                    {p.statut === 'EN_ATTENTE' ? 'En Attente' : 'Validé'}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  {p.statut === 'EN_ATTENTE' && (
                    <button
                      onClick={() => onValiderPaiement(p.id)}
                      className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-xs font-medium transition-colors"
                    >
                      Valider
                    </button>
                  )}
                  <button onClick={() => printReceipt(p)} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition">
                    <Download className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
            {paiements.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500 italic">Aucun paiement enregistré</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="md:hidden grid grid-cols-1 gap-4">
        {paiements.map(p => (
          <MobilePaiementCard key={p.id} paiement={p} />
        ))}
      </div>
    </div>
  );
}
