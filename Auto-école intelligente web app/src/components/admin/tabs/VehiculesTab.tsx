import React from 'react';
import { Plus, Car, Edit, Trash2 } from 'lucide-react';
import { VehiculeDTO } from '../../../services/vehiculeService';
import { MobileVehiculeCard } from '../../mobile/MobileVehiculeCard';

interface VehiculesTabProps {
  vehicules: VehiculeDTO[];
  setShowAddVehicule: (s: boolean) => void;
  setSelectedVehicule: (v: VehiculeDTO) => void;
  setShowEditVehicule: (s: boolean) => void;
  setShowDeleteVehicule: (s: boolean) => void;
  vehiculeStatusColor: (s: string) => string;
}

export function VehiculesTab({
  vehicules, setShowAddVehicule, setSelectedVehicule, setShowEditVehicule, setShowDeleteVehicule, vehiculeStatusColor
}: VehiculesTabProps) {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Gestion des Véhicules</h2>
        <button onClick={() => setShowAddVehicule(true)} className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition w-full sm:w-auto">
          <Plus className="w-5 h-5" />Ajouter Véhicule
        </button>
      </div>

      <div className="hidden md:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicules.map((v) => (
          <div key={v.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Car className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-900">{v.marque} {v.modele}</p>
                  <p className="text-sm text-gray-600">{v.immatriculation}</p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${vehiculeStatusColor(v.statut)}`}>
                {v.statut}
              </span>
            </div>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm"><span className="text-gray-600">Kilométrage:</span><span className="font-medium text-gray-900">{v.kilometrage?.toLocaleString()} km</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-600">Prochaine visite:</span><span className="font-medium text-gray-900">{v.prochaineVisite || '-'}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-600">Prochaine vignette:</span><span className="font-medium text-gray-900">{v.prochaineVignette || '-'}</span></div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setSelectedVehicule(v); setShowEditVehicule(true); }} className="flex-1 flex items-center justify-center gap-2 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 transition text-sm font-medium"><Edit className="w-4 h-4" />Modifier</button>
              <button onClick={() => { setSelectedVehicule(v); setShowDeleteVehicule(true); }} className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 transition text-sm font-medium"><Trash2 className="w-4 h-4" />Supprimer</button>
            </div>
          </div>
        ))}
      </div>
      <div className="md:hidden grid grid-cols-1 gap-4">
        {vehicules.map((v) => (
          <MobileVehiculeCard key={v.id} vehicule={v} vehiculeStatusColor={vehiculeStatusColor} onEdit={(ve) => { setSelectedVehicule(ve); setShowEditVehicule(true); }} onDelete={(ve) => { setSelectedVehicule(ve); setShowDeleteVehicule(true); }} />
        ))}
      </div>
    </div>
  );
}
