import React from 'react';
import { MapPin, AlertCircle } from 'lucide-react';
import { Modal } from '../../shared/Modal';
import { DemandeSeanceDTO } from '../../../services/demandeSeanceService';

interface EditDemandeModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDemande: DemandeSeanceDTO | null;
  editDate: string;
  setEditDate: (date: string) => void;
  editTime: string;
  setEditTime: (time: string) => void;
  editLieu: string;
  setEditLieu: (lieu: string) => void;
  editCommentaire: string;
  setEditCommentaire: (comm: string) => void;
  modalError: string | null;
  onSave: () => void;
}

export function EditDemandeModal({
  isOpen,
  onClose,
  selectedDemande,
  editDate,
  setEditDate,
  editTime,
  setEditTime,
  editLieu,
  setEditLieu,
  editCommentaire,
  setEditCommentaire,
  modalError,
  onSave
}: EditDemandeModalProps) {
  if (!selectedDemande) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Proposer une nouvelle date">
      <div className="space-y-6">
        <p className="text-sm text-gray-500">L'élève <strong>{selectedDemande.eleveNom}</strong> sera notifié et devra accepter ou refuser votre proposition.</p>

        {selectedDemande.solde < 0 && (
          <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-700 animate-pulse">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <div className="text-xs">
              <p className="font-bold uppercase tracking-wider text-[10px]">Dette détectée</p>
              <p className="font-medium">Cet élève doit {Math.abs(selectedDemande.solde)} TND</p>
            </div>
          </div>
        )}
        
        {modalError && (
          <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm animate-in fade-in slide-in-from-top-1">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span className="font-bold">{modalError}</span>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-green-500 outline-none transition font-medium"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Heure</label>
              <input
                type="time"
                value={editTime}
                onChange={(e) => setEditTime(e.target.value)}
                min="07:00" max="19:00"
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
                value={editLieu}
                onChange={(e) => setEditLieu(e.target.value)}
                placeholder="Ex: Agence, Domicile..."
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition font-medium"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Commentaires / Remarques (optionnel)</label>
            <textarea
              value={editCommentaire}
              onChange={(e) => setEditCommentaire(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition font-medium"
              rows={2}
            ></textarea>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              onClick={onSave}
              className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg"
            >
              Envoyer la proposition
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-200 transition"
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
