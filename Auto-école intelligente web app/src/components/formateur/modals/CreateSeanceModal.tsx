import React from 'react';
import { Plus, X, Clock } from 'lucide-react';
import { Modal } from '../../shared/Modal';

interface CreateSeanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  newSeance: { date: string; heure: string; capaciteMax: number };
  setNewSeance: (seance: any) => void;
  onSubmit: () => void;
}

export function CreateSeanceModal({
  isOpen,
  onClose,
  newSeance,
  setNewSeance,
  onSubmit
}: CreateSeanceModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Nouvelle Séance">
      <div className="space-y-6">
        <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/50 -mx-6 -mt-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-600 rounded-2xl shadow-lg shadow-orange-100">
              <Plus className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Planifier un cours</h3>
              <p className="text-sm text-gray-500">Cours de code de la route</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Date du cours</label>
            <input
              type="date"
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-600 transition-all font-medium text-gray-900 shadow-inner"
              value={newSeance.date}
              onChange={(e) => setNewSeance({ ...newSeance, date: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Heure de début</label>
            <input
              type="time"
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-600 transition-all font-medium text-gray-900 shadow-inner"
              value={newSeance.heure}
              onChange={(e) => setNewSeance({ ...newSeance, heure: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Capacité maximale</label>
            <input
              type="number"
              min="1"
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-600 transition-all font-medium text-gray-900 shadow-inner"
              value={newSeance.capaciteMax}
              onChange={(e) => setNewSeance({ ...newSeance, capaciteMax: parseInt(e.target.value) || 15 })}
            />
          </div>
          <div className="bg-orange-50/50 p-4 rounded-2xl border border-orange-100/50">
            <div className="flex gap-3">
              <Clock className="w-5 h-5 text-orange-600 shrink-0" />
              <p className="text-sm text-orange-800 leading-relaxed font-medium">
                La durée de la séance est configurée automatiquement selon les règles de l'auto-école.
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <button
            onClick={onSubmit}
            disabled={!newSeance.date || !newSeance.heure}
            className="flex-1 py-4 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all active:scale-[0.98] shadow-lg shadow-orange-100 uppercase tracking-wider disabled:opacity-50 disabled:shadow-none"
          >
            Confirmer la séance
          </button>
          <button
            onClick={onClose}
            className="px-6 py-4 bg-white text-gray-600 rounded-2xl font-bold text-sm hover:bg-gray-100 transition-all border border-gray-100"
          >
            Annuler
          </button>
        </div>
      </div>
    </Modal>
  );
}
