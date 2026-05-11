import { Trash2, DollarSign, ArrowDownRight, ArrowUpRight, FileText } from 'lucide-react';
import { PaiementDTO } from '../../services/paiementService';
import { DepenseDTO } from '../../services/depenseService';

interface MobilePaiementCardProps {
  paiement: PaiementDTO;
}

export function MobilePaiementCard({ paiement }: MobilePaiementCardProps) {
  const isRemboursement = paiement.statut === 'REMBOURSE';
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col gap-3">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isRemboursement ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
            {isRemboursement ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
          </div>
          <div>
            <p className="font-bold text-gray-900">{paiement.eleveNom}</p>
            <p className="text-xs text-gray-500">Reçu N° {paiement.numeroRecu}</p>
          </div>
        </div>
        <div className="text-right">
          <span className={`font-bold ${isRemboursement ? 'text-red-600' : 'text-green-600'}`}>
            {isRemboursement ? '-' : '+'}{paiement.montant} TND
          </span>
          <p className="text-[10px] text-gray-400 mt-1">{new Date(paiement.datePaiement).toLocaleDateString()}</p>
        </div>
      </div>
      
      <div className="bg-gray-50 p-2 rounded-lg text-xs text-gray-600">
        <div className="flex justify-between items-center mb-1">
          <span className="text-gray-400">Mode</span>
          <span className="font-medium">{paiement.modePaiement}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-400">Contrat</span>
          <span className="font-medium">{paiement.contratNumero}</span>
        </div>
      </div>
    </div>
  );
}

interface MobileDepenseCardProps {
  depense: DepenseDTO;
  onDelete: (id: number) => void;
}

export function MobileDepenseCard({ depense, onDelete }: MobileDepenseCardProps) {
  const isRemboursement = depense.type === 'REMBOURSEMENT';
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col gap-3">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-600">
            {isRemboursement ? <ArrowUpRight className="w-5 h-5" /> : <DollarSign className="w-5 h-5" />}
          </div>
          <div>
            <p className="font-bold text-gray-900 truncate max-w-[150px]">{depense.description}</p>
            <p className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded inline-block mt-1">
              {depense.type}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className="font-bold text-red-600">
            -{depense.montant} TND
          </span>
          <p className="text-[10px] text-gray-400 mt-1">{new Date(depense.dateDepense).toLocaleDateString()}</p>
        </div>
      </div>
      
      <div className="flex justify-between items-center pt-2 border-t border-gray-100">
        <span className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded">
          {depense.modePaiement}
        </span>
        <button 
          onClick={() => onDelete(depense.id)}
          className="p-1.5 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition" 
          title="Supprimer la dépense"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
