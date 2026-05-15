import React from 'react';
import { Car } from 'lucide-react';
import { VehiculeDTO } from '../../../services/vehiculeService';

interface VehiculeTabProps {
  monVehicule: VehiculeDTO | null;
  vehiculeStatusForm: { statut: string; commentaire: string };
  setVehiculeStatusForm: React.Dispatch<React.SetStateAction<{ statut: string; commentaire: string }>>;
  onSubmitStatus: (e: React.FormEvent) => void;
}

export function VehiculeTab({ 
  monVehicule, 
  vehiculeStatusForm, 
  setVehiculeStatusForm, 
  onSubmitStatus 
}: VehiculeTabProps) {
  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Mon Véhicule de Travail</h2>
      {monVehicule ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="flex items-center gap-6 mb-8">
              <div className="w-20 h-20 bg-green-50 rounded-2xl flex items-center justify-center border border-green-100">
                <Car className="w-10 h-10 text-green-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{monVehicule.marque} {monVehicule.modele}</h3>
                <p className="text-gray-500 font-mono bg-gray-100 px-2 py-0.5 rounded mt-1 inline-block">{monVehicule.immatriculation}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between p-4 bg-gray-50 rounded-xl">
                <span className="text-gray-500">Date d'achat</span>
                <span className="font-bold text-gray-900">{monVehicule.dateAchat ? new Date(monVehicule.dateAchat).getFullYear() : 'N/A'}</span>
              </div>
              <div className="flex justify-between p-4 bg-gray-50 rounded-xl">
                <span className="text-gray-500">Kilométrage</span>
                <span className="font-bold text-gray-900">{monVehicule.kilometrage} km</span>
              </div>
              <div className="flex justify-between p-4 bg-gray-50 rounded-xl items-center">
                <span className="text-gray-500">Statut</span>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider">
                  {monVehicule.statut || 'Disponible'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h4 className="text-lg font-bold text-gray-900 mb-6">Mettre à jour le statut</h4>
            <form onSubmit={onSubmitStatus} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Nouveau Statut</label>
                <select
                  value={vehiculeStatusForm.statut}
                  onChange={(e) => setVehiculeStatusForm({ ...vehiculeStatusForm, statut: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition"
                >
                  <option value="DISPONIBLE">DISPONIBLE</option>
                  <option value="HORS_SERVICE">HORS SERVICE</option>
                  <option value="EN_UTILISATION">EN UTILISATION</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Commentaires / Raison</label>
                <textarea
                  rows={3}
                  value={vehiculeStatusForm.commentaire}
                  onChange={(e) => setVehiculeStatusForm({ ...vehiculeStatusForm, commentaire: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition resize-none"
                  placeholder="Détails de l'état du véhicule..."
                ></textarea>
              </div>
              <button type="submit" className="w-full bg-gray-900 text-white py-3 rounded-xl font-bold hover:bg-black transition shadow-lg">
                Enregistrer les modifications
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 text-center border-2 border-dashed border-gray-100">
          <Car className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Aucun véhicule ne vous est actuellement assigné</p>
        </div>
      )}
    </div>
  );
}
