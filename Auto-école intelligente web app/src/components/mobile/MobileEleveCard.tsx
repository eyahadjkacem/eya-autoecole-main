import { Eye, Edit, Archive, RefreshCw } from 'lucide-react';
import { EleveDTO } from '../../services/eleveService';

interface MobileEleveCardProps {
  eleve: EleveDTO;
  showArchived: boolean;
  statusColor: (statut: string) => string;
  onView: (eleve: EleveDTO) => void;
  onEdit: (eleve: EleveDTO) => void;
  onArchive: (eleve: EleveDTO) => void;
  onReactivate: (id: number) => void;
}

export function MobileEleveCard({
  eleve,
  showArchived,
  statusColor,
  onView,
  onEdit,
  onArchive,
  onReactivate
}: MobileEleveCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col gap-3">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg">
            {eleve.prenom.charAt(0)}
          </div>
          <div>
            <p className="font-bold text-gray-900">{eleve.prenom} {eleve.nom}</p>
            <p className="text-sm text-gray-500">CIN: {eleve.cin}</p>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusColor(eleve.statut)}`}>
          {eleve.statut.replace('_', ' ')}
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
        <div className="flex flex-col">
          <span className="text-xs text-gray-400">Téléphone</span>
          <span className="font-medium">{eleve.telephone || 'N/A'}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-400">Inscription</span>
          <span className="font-medium">{new Date(eleve.dateInscription).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
        <button 
          onClick={() => onView(eleve)}
          className="p-2 text-green-600 bg-green-50 rounded-lg hover:bg-green-100 transition" 
          title="Dossier"
        >
          <Eye className="w-5 h-5" />
        </button>
        
        {!showArchived ? (
          <>
            <button 
              onClick={() => onEdit(eleve)}
              className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition" 
              title="Modifier"
            >
              <Edit className="w-5 h-5" />
            </button>
            <button 
              onClick={() => onArchive(eleve)}
              className="p-2 text-orange-600 bg-orange-50 rounded-lg hover:bg-orange-100 transition" 
              title="Archiver"
            >
              <Archive className="w-5 h-5" />
            </button>
          </>
        ) : (
          <button 
            onClick={() => onReactivate(eleve.id)}
            className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition" 
            title="Réactiver"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
