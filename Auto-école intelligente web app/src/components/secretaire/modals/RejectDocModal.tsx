import React from 'react';
import { Modal } from '../../shared/Modal';

interface RejectDocModalProps {
  isOpen: boolean;
  onClose: () => void;
  rejectMotif: string;
  setRejectMotif: (motif: string) => void;
  onSubmit: () => void;
}

export function RejectDocModal({
  isOpen, onClose, rejectMotif, setRejectMotif, onSubmit
}: RejectDocModalProps) {
  const inp = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 transition-all duration-300 outline-none text-gray-700 placeholder-gray-400 shadow-sm";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Refuser le document">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Motif du refus</label>
          <textarea
            className={inp}
            rows={4}
            placeholder="Expliquez pourquoi le document est refusé..."
            value={rejectMotif}
            onChange={(e) => setRejectMotif(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800">Annuler</button>
          <button
            onClick={onSubmit}
            disabled={!rejectMotif}
            className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition disabled:opacity-50"
          >
            Confirmer le refus
          </button>
        </div>
      </div>
    </Modal>
  );
}
