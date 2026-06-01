import React from 'react';
import { Plus, Download, Trash2 } from 'lucide-react';
import { PaiementDTO } from '../../../services/paiementService';
import { DepenseDTO } from '../../../services/depenseService';
import { MobilePaiementCard, MobileDepenseCard } from '../../mobile/MobileFinanceCard';
import { printReceipt } from '../../../utils/printUtils';

interface FinancesTabProps {
  activeFinanceTab: 'revenus' | 'depenses';
  setActiveFinanceTab: (t: 'revenus' | 'depenses') => void;
  totalRevenu: number;
  totalDepense: number;
  paiements: PaiementDTO[];
  depenses: DepenseDTO[];
  setShowAddPaiement: (s: boolean) => void;
  setShowAddDepense: (s: boolean) => void;
  handleDeleteDepense: (id: number) => void;
  onValiderPaiement: (id: number) => void;
}

export function FinancesTab({
  activeFinanceTab, setActiveFinanceTab, totalRevenu, totalDepense, paiements, depenses,
  setShowAddPaiement, setShowAddDepense, handleDeleteDepense, onValiderPaiement
}: FinancesTabProps) {
  const encaissements = paiements.filter(p => p.statut !== 'REMBOURSE');

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Gestion des Finances</h2>
          <div className="h-1.5 w-12 bg-blue-600 rounded-full mt-2"></div>
        </div>
        <div className="flex bg-white p-1.5 rounded-2xl border border-gray-100 shadow-sm">
          <button onClick={() => setActiveFinanceTab('revenus')} className={`px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${activeFinanceTab === 'revenus' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-500 hover:bg-gray-50'}`}>Revenus</button>
          <button onClick={() => setActiveFinanceTab('depenses')} className={`px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${activeFinanceTab === 'depenses' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-gray-500 hover:bg-gray-50'}`}>Dépenses</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"><p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Revenus Totaux</p><p className="text-3xl font-black text-green-600">+{totalRevenu.toLocaleString()} TND</p></div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"><p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Dépenses Totales</p><p className="text-3xl font-black text-red-600">-{totalDepense.toLocaleString()} TND</p></div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"><p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Balance Nette</p><p className={`text-3xl font-black ${totalRevenu - totalDepense >= 0 ? 'text-blue-600' : 'text-red-600'}`}>{(totalRevenu - totalDepense).toLocaleString()} TND</p></div>
      </div>

      {activeFinanceTab === 'revenus' && (
        <div className="animate-in slide-in-from-left duration-300">
          <div className="flex justify-end gap-3 mb-6">
            <button onClick={() => setShowAddPaiement(true)} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition font-bold shadow-lg shadow-blue-100"><Plus className="w-5 h-5" />Nouveau Paiement</button>
          </div>
          <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr><th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">N° Reçu</th><th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Élève</th><th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Date</th><th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Montant</th><th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Mode</th><th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Statut</th><th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {encaissements.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-5 font-bold text-gray-900">{p.numeroRecu}</td>
                    <td className="px-8 py-5"><p className="font-bold text-gray-900">{p.eleveNom || '-'}</p><p className="text-xs text-gray-500">{p.contratNumero || ''}</p></td>
                    <td className="px-8 py-5 text-sm text-gray-600">{p.datePaiement}</td>
                    <td className="px-8 py-5"><p className="font-black text-green-600">+{p.montant?.toLocaleString()} TND</p></td>
                    <td className="px-8 py-5 text-sm text-gray-600 font-medium">{p.modePaiement}</td>
                    <td className="px-8 py-5">
                      <span className={`px-4 py-1.5 rounded-full text-[11px] font-bold shadow-sm ${p.statut === 'EN_ATTENTE' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                        {p.statut === 'EN_ATTENTE' ? 'EN ATTENTE' : 'VALIDÉ'}
                      </span>
                    </td>
                    <td className="px-8 py-5 flex items-center gap-2">
                      {p.statut === 'EN_ATTENTE' && (
                        <button onClick={() => onValiderPaiement(p.id)} className="text-white bg-green-600 hover:bg-green-700 px-3 py-1.5 rounded-lg transition text-xs font-bold shadow-sm">
                          Valider
                        </button>
                      )}
                      <button onClick={() => printReceipt(p)} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition"><Download className="w-5 h-5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="md:hidden grid grid-cols-1 gap-4">
            {encaissements.map((p) => <MobilePaiementCard key={p.id} paiement={p} />)}
          </div>
        </div>
      )}

      {activeFinanceTab === 'depenses' && (
        <div className="animate-in slide-in-from-right duration-300">
          <div className="flex justify-end mb-6">
            <button onClick={() => setShowAddDepense(true)} className="flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 transition font-bold shadow-lg shadow-red-100"><Plus className="w-5 h-5" />Enregistrer une Dépense</button>
          </div>
          <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr><th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Date</th><th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Type</th><th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Description</th><th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Montant</th><th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest">Mode</th><th className="px-8 py-5 text-left text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {depenses.map((d) => (
                  <tr key={d.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-5 text-sm font-bold text-gray-600">{d.dateDepense}</td>
                    <td className="px-8 py-5"><span className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest ${d.type === 'VEHICULE' ? 'bg-orange-100 text-orange-700' : d.type === 'PERSONNEL' ? 'bg-blue-100 text-blue-700' : d.type === 'ECOLE' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>{d.type}</span></td>
                    <td className="px-8 py-5 font-medium text-gray-900">{d.description}</td>
                    <td className="px-8 py-5 font-black text-red-600">-{d.montant?.toLocaleString()} TND</td>
                    <td className="px-8 py-5 text-sm text-gray-600 font-medium">{d.modePaiement}</td>
                    <td className="px-8 py-5"><div className="flex justify-center"><button onClick={() => handleDeleteDepense(d.id)} className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition"><Trash2 className="w-5 h-5" /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="md:hidden grid grid-cols-1 gap-4">
            {depenses.map((d) => <MobileDepenseCard key={d.id} depense={d} onDelete={handleDeleteDepense} />)}
          </div>
        </div>
      )}
    </div>
  );
}
