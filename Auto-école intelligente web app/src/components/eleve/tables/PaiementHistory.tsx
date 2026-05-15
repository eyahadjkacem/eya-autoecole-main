import React from 'react';
import { PaiementDTO } from '../../../services/paiementService';
import { DepenseDTO } from '../../../services/depenseService';

interface PaiementHistoryProps {
  paiements: PaiementDTO[];
  remboursements: DepenseDTO[];
}

export const PaiementHistory: React.FC<PaiementHistoryProps> = ({ paiements, remboursements }) => {
  const history = [
    ...paiements.map(p => ({ 
      date: p.datePaiement, 
      label: `Paiement ${p.modePaiement} ${p.numeroRecu ? '(Recu N°'+p.numeroRecu+')' : ''}`, 
      montant: p.montant, 
      color: 'text-green-600',
      bg: 'bg-green-50'
    })),
    ...remboursements.map(r => ({ 
      date: r.dateDepense, 
      label: `Remboursement ${r.modePaiement}`, 
      montant: -r.montant, 
      color: 'text-red-600',
      bg: 'bg-red-50'
    }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="divide-y divide-gray-50">
        {history.map((item, idx) => (
          <div key={idx} className="p-4 hover:bg-gray-50/50 transition flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 ${item.bg} ${item.color} rounded-xl flex items-center justify-center font-bold text-xs`}>
                {item.montant > 0 ? '+' : '-'}
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">{item.label}</p>
                <p className="text-[10px] text-gray-400 font-medium">{new Date(item.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
            </div>
            <p className={`font-black text-sm ${item.color}`}>{item.montant.toLocaleString()} TND</p>
          </div>
        ))}
        {history.length === 0 && (
          <div className="p-10 text-center text-gray-400 text-xs italic">
            Aucun historique de paiement disponible
          </div>
        )}
      </div>
    </div>
  );
};
