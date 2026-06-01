import React from 'react';
import { Calendar, X } from 'lucide-react';
import { Modal } from '../../shared/Modal';

interface EditExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingExam: any;
  setEditingExam: (exam: any) => void;
  onSubmit: () => void;
}

export function EditExamModal({
  isOpen,
  onClose,
  editingExam,
  setEditingExam,
  onSubmit
}: EditExamModalProps) {
  if (!isOpen || !editingExam) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-300">
        <div className="p-8 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-100">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Modifier l'Examen</h3>
              <p className="text-sm text-gray-500">{editingExam.eleveNom}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-xl transition-colors text-gray-400"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-10 space-y-8">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Date</label>
              <input
                type="date"
                value={editingExam.dateExamen}
                onChange={(e) => setEditingExam({ ...editingExam, dateExamen: e.target.value })}
                className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-bold text-gray-900 shadow-inner"
              />
            </div>
            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Heure</label>
              <input
                type="time"
                value={editingExam.heureExamen}
                onChange={(e) => setEditingExam({ ...editingExam, heureExamen: e.target.value })}
                className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-bold text-gray-900 shadow-inner"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Centre d'examen</label>
            <input
              type="text"
              value={editingExam.centreExamen || ''}
              onChange={(e) => setEditingExam({ ...editingExam, centreExamen: e.target.value })}
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-bold text-gray-900 shadow-inner"
              placeholder="Ex: Centre Principal"
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1">Remarques</label>
            <textarea
              value={editingExam.remarques || ''}
              onChange={(e) => setEditingExam({ ...editingExam, remarques: e.target.value })}
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-medium text-gray-900 shadow-inner resize-none h-24"
              placeholder="Notes optionnelles..."
            />
          </div>

          <div className="pt-4 flex gap-4">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all"
            >
              Annuler
            </button>
            <button
              onClick={onSubmit}
              className="flex-[2] px-6 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-[0.98]"
            >
              Mettre à jour
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
