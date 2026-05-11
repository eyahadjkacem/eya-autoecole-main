import { FileText, Eye, Edit, Trash2 } from 'lucide-react';
import { ContratDTO } from '../../services/contratService';

interface MobileContratCardProps {
  contrat: ContratDTO;
  onView?: (contrat: ContratDTO) => void;
  onEdit?: (contrat: ContratDTO) => void;
  onTerminate?: (id: number) => void;
}

export function MobileContratCard({ contrat, onView, onEdit, onTerminate }: MobileContratCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col gap-3">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-bold text-lg">
            {contrat.eleveNom.charAt(0)}
          </div>
          <div>
            <p className="font-bold text-gray-900">{contrat.eleveNom}</p>
            <p className="text-xs text-gray-500">N° {contrat.numeroContrat}</p>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${contrat.termine ? 'bg-gray-100 text-gray-700' : 'bg-green-100 text-green-700'}`}>
          {contrat.termine ? 'Terminé' : 'En cours'}
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
        <div className="flex flex-col">
          <span className="text-xs text-gray-400">Permis</span>
          <span className="font-bold text-gray-800">{contrat.permisLibelle}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-400">Moniteur</span>
          <span className="font-medium truncate">{contrat.moniteurNom || 'N/A'}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-400">Date création</span>
          <span className="font-medium">{new Date(contrat.dateGeneration).toLocaleDateString()}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-400">Montant total</span>
          <span className="font-bold text-blue-600">{contrat.montantTotal} TND</span>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
        {onView && (
          <button 
            onClick={() => onView(contrat)}
            className="p-2 text-green-600 bg-green-50 rounded-lg hover:bg-green-100 transition" 
            title="Détails"
          >
            <Eye className="w-5 h-5" />
          </button>
        )}
        
        {!contrat.termine && onEdit && (
          <button 
            onClick={() => onEdit(contrat)}
            className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition" 
            title="Modifier"
          >
            <Edit className="w-5 h-5" />
          </button>
        )}
        
        {!contrat.termine && onTerminate && (
          <button 
            onClick={() => onTerminate(contrat.id)}
            className="p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition" 
            title="Terminer le contrat"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
