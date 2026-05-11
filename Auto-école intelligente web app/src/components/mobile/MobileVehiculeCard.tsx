import { Edit, Trash2, Car, Calendar, Wrench } from 'lucide-react';
import { VehiculeDTO } from '../../services/vehiculeService';

interface MobileVehiculeCardProps {
  vehicule: VehiculeDTO;
  vehiculeStatusColor: (statut: string) => string;
  onEdit: (vehicule: VehiculeDTO) => void;
  onDelete: (vehicule: VehiculeDTO) => void;
}

export function MobileVehiculeCard({
  vehicule,
  vehiculeStatusColor,
  onEdit,
  onDelete
}: MobileVehiculeCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col gap-3">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <p className="font-bold text-gray-900">{vehicule.marque} {vehicule.modele}</p>
            <p className="text-sm font-medium text-gray-500">{vehicule.immatriculation}</p>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${vehiculeStatusColor(vehicule.statut)}`}>
          {vehicule.statut.replace('_', ' ')}
        </span>
      </div>
      
      <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-600 space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-400 flex items-center gap-1"><Calendar className="w-3 h-3"/> Visite</span>
          <span className="font-medium text-orange-600">{vehicule.prochaineVisite ? new Date(vehicule.prochaineVisite).toLocaleDateString() : 'N/A'}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-400 flex items-center gap-1"><Wrench className="w-3 h-3"/> Vignette</span>
          <span className="font-medium text-orange-600">{vehicule.prochaineVignette ? new Date(vehicule.prochaineVignette).toLocaleDateString() : 'N/A'}</span>
        </div>
        <div className="flex justify-between items-center pt-1 border-t border-gray-200">
          <span className="text-xs text-gray-400">Kilométrage</span>
          <span className="font-bold text-gray-900">{vehicule.kilometrage?.toLocaleString() || 0} km</span>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
        <button 
          onClick={() => onEdit(vehicule)}
          className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition" 
          title="Modifier"
        >
          <Edit className="w-5 h-5" />
        </button>
        <button 
          onClick={() => onDelete(vehicule)}
          className="p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition" 
          title="Supprimer"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
