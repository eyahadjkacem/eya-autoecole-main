import React from 'react';
import { Calendar } from 'lucide-react';
import { Modal } from '../../shared/Modal';
import { ExamenResponse } from '../../../services/examenConduiteService';

interface EditExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  examToEdit: ExamenResponse | null;
  setExamToEdit: (exam: ExamenResponse) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function EditExamModal({
  isOpen,
  onClose,
  examToEdit,
  setExamToEdit,
  onSubmit
}: EditExamModalProps) {
  if (!examToEdit) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Modifier l'Examen">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="bg-blue-50 p-4 rounded-xl mb-4">
          <p className="text-sm text-gray-500">Élève</p>
          <p className="font-bold text-lg text-gray-900">{examToEdit.eleveNom}</p>
          <p className="text-xs text-blue-600 font-bold mt-1 uppercase tracking-wider">{examToEdit.type}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Date</label>
            <input
              required
              type="date"
              value={examToEdit.dateExamen}
              onChange={(e) => setExamToEdit({ ...examToEdit, dateExamen: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition font-medium"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Heure</label>
            <input
              required
              type="time"
              value={examToEdit.heureExamen}
              onChange={(e) => setExamToEdit({ ...examToEdit, heureExamen: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition font-medium"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Centre d'examen</label>
          <input
            type="text"
            value={examToEdit.centreExamen || ''}
            onChange={(e) => setExamToEdit({ ...examToEdit, centreExamen: e.target.value })}
            className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition font-medium"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg"
          >
            Enregistrer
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
    </Modal>
  );
}
