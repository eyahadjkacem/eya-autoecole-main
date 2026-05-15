import React from 'react';
import { Plus, MapPin, AlertCircle } from 'lucide-react';
import { Modal } from '../../shared/Modal';
import { ContratDTO } from '../../../services/contratService';

interface AddSeanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  newSeance: { contratId: string; date: string; heure: string; remarques: string; lieuRendezVous: string };
  setNewSeance: (seance: any) => void;
  mesContrats: ContratDTO[];
  modalError: string | null;
  onSubmit: (e: React.FormEvent) => void;
}

export function AddSeanceModal({
  isOpen,
  onClose,
  newSeance,
  setNewSeance,
  mesContrats,
  modalError,
  onSubmit
}: AddSeanceModalProps) {
  const selectedContrat = mesContrats.find(c => c.id === parseInt(newSeance.contratId));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ajouter une séance">
      <div className="space-y-6">
        <div className="flex items-center gap-2 mb-2">
          <Plus className="w-6 h-6 text-green-600" />
          <h3 className="text-xl font-bold text-gray-900">Nouvelle séance de conduite</h3>
        </div>

        {modalError && (
          <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm animate-in fade-in slide-in-from-top-1">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span className="font-bold">{modalError}</span>
            </div>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Contrat de l'Élève</label>
            <select
              required
              value={newSeance.contratId}
              onChange={(e) => setNewSeance({ ...newSeance, contratId: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition font-medium"
            >
              <option value="">Sélectionner un contrat actif</option>
              {mesContrats.map(contrat => (
                <option key={contrat.id} value={contrat.id}>
                  {contrat.eleveNom} - {contrat.permisLibelle}
                </option>
              ))}
            </select>
            {selectedContrat && selectedContrat.solde < 0 && (
              <div className="mt-2 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-700 animate-in slide-in-from-top-1">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-xs font-bold uppercase tracking-wider">
                  Dette détectée : {selectedContrat.solde} TND
                </p>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Date</label>
              <input
                required
                type="date"
                value={newSeance.date}
                onChange={(e) => setNewSeance({ ...newSeance, date: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition font-medium"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Heure de début</label>
              <input
                required
                type="time"
                value={newSeance.heure}
                onChange={(e) => setNewSeance({ ...newSeance, heure: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition font-medium"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Lieu de rendez-vous (optionnel)</label>
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={newSeance.lieuRendezVous}
                onChange={(e) => setNewSeance({ ...newSeance, lieuRendezVous: e.target.value })}
                placeholder="Ex: Agence, Devant le lycée..."
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition font-medium"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Remarques (optionnel)</label>
            <textarea
              value={newSeance.remarques}
              onChange={(e) => setNewSeance({ ...newSeance, remarques: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition font-medium"
              rows={3}
            ></textarea>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition shadow-lg"
            >
              Créer
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-200 transition"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
