import React from 'react';
import { Trash2, AlertCircle } from 'lucide-react';
import { Modal } from '../../shared/Modal';

interface CancelSeanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason: string;
  setReason: (reason: string) => void;
  onConfirm: () => void;
}

export function CancelSeanceModal({ isOpen, onClose, reason, setReason, onConfirm }: CancelSeanceModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Annuler la séance">
      <div className="space-y-6">
        <div className="bg-red-50 p-4 rounded-xl flex items-center gap-3 border border-red-100">
          <Trash2 className="w-6 h-6 text-red-600" />
          <p className="text-sm text-red-700 font-medium">
            Attention : L'annulation est irréversible. Un SMS de notification sera envoyé à l'élève.
          </p>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">
            Raison de l'annulation <span className="text-red-500">*</span>
          </label>
          <textarea
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition resize-none"
            rows={3}
            placeholder="La raison est obligatoire pour informer l'élève..."
          ></textarea>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            disabled={!reason.trim()}
            className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirmer l'annulation
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-200 transition"
          >
            Retour
          </button>
        </div>
      </div>
    </Modal>
  );
}
