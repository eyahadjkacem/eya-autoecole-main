import { Eye, Edit, Trash2, RefreshCw } from 'lucide-react';
import { EmployeDTO } from '../../services/employeService';

interface MobileEmployeCardProps {
  employe: EmployeDTO;
  roleType: 'MONITEUR' | 'FORMATEUR' | 'SECRETAIRE';
  showArchived: boolean;
  onView: (employe: EmployeDTO) => void;
  onEdit: (employe: EmployeDTO) => void;
  onDeactivate: (employe: EmployeDTO) => void;
  onReactivate: (id: number, role: string) => void;
}

export function MobileEmployeCard({
  employe,
  roleType,
  showArchived,
  onView,
  onEdit,
  onDeactivate,
  onReactivate
}: MobileEmployeCardProps) {
  
  // Choose color based on role
  const getRoleColor = () => {
    switch (roleType) {
      case 'MONITEUR': return 'bg-green-100 text-green-600';
      case 'FORMATEUR': return 'bg-orange-100 text-orange-600';
      case 'SECRETAIRE': return 'bg-purple-100 text-purple-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col gap-3">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${getRoleColor()}`}>
            {employe.prenom.charAt(0)}
          </div>
          <div>
            <p className="font-bold text-gray-900">{employe.prenom} {employe.nom}</p>
            <p className="text-sm text-gray-500">{employe.telephone || 'Pas de tél'}</p>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${employe.actif ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-600'}`}>
          {employe.actif ? 'Actif' : 'Inactif'}
        </span>
      </div>
      
      <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-600 space-y-1">
        <div className="flex justify-between">
          <span className="text-xs text-gray-400">Email</span>
          <span className="font-medium">{employe.email || 'N/A'}</span>
        </div>
        
        {roleType === 'MONITEUR' && (
          <div className="flex justify-between pt-1">
            <span className="text-xs text-gray-400">Véhicule</span>
            <span className="font-medium text-gray-900">{employe.vehiculeImmatriculation || 'Non assigné'}</span>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
        <button 
          onClick={() => onView(employe)}
          className="p-2 text-green-600 bg-green-50 rounded-lg hover:bg-green-100 transition" 
          title="Fiche"
        >
          <Eye className="w-5 h-5" />
        </button>
        
        {!showArchived ? (
          <>
            <button 
              onClick={() => onEdit(employe)}
              className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition" 
              title="Modifier"
            >
              <Edit className="w-5 h-5" />
            </button>
            <button 
              onClick={() => onDeactivate(employe)}
              className="p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition" 
              title="Désactiver"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </>
        ) : (
          <button 
            onClick={() => onReactivate(employe.id, roleType)}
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
