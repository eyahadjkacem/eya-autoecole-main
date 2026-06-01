import React from 'react';
import { Calendar, CheckCircle, XCircle, Trash2, AlertCircle, MapPin, FileText } from 'lucide-react';
import { Modal } from '../../shared/Modal';

interface PresenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSeance: any;
  onMarquerPresence: (status: 'PRESENT' | 'ABSENT') => void;
  onAnnulerSeance: (seance: any) => void;
}

export function PresenceModal({
  isOpen,
  onClose,
  selectedSeance,
  onMarquerPresence,
  onAnnulerSeance
}: PresenceModalProps) {
  if (!selectedSeance) return null;

  const isFuture = new Date(`${selectedSeance.date}T${selectedSeance.heure}`) > new Date();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Gérer la séance">
      <div className="space-y-6">
        <div className="bg-gray-50 rounded-xl p-4 mb-6">
          <p className="text-sm text-gray-500 mb-1">Élève</p>
          <p className="font-bold text-lg text-gray-900">{selectedSeance.eleveNom}</p>
          <div className="flex gap-4 mt-2 text-xs font-medium text-gray-600">
            <span>{selectedSeance.date}</span>
            <span>{selectedSeance.heure}</span>
          </div>
        </div>

        {/* Détails de la séance */}
        <div className="border-t border-gray-100 pt-4">
          <p className="text-sm font-bold text-gray-700 mb-3">Détails de la séance :</p>
          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Lieu de rendez-vous</p>
                <p className="text-sm font-semibold text-gray-800">{selectedSeance.lieuRendezVous || 'Non spécifié'}</p>
              </div>
            </div>
            {selectedSeance.remarques && (
              <div className="flex items-start gap-2.5 pt-2 border-t border-gray-100">
                <FileText className="w-4 h-4 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Remarques / Notes</p>
                  <p className="text-sm text-gray-600 italic">"{selectedSeance.remarques}"</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {isFuture ? (
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600" />
                <p className="text-sm text-blue-700">
                  Cette séance est planifiée dans le futur. Vous pourrez marquer la présence une fois l'heure de début atteinte.
                </p>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-sm font-bold text-gray-700 mb-3">Marquer la présence :</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => onMarquerPresence('PRESENT')}
                  className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition shadow-sm flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" /> Présent
                </button>
                <button
                  onClick={() => onMarquerPresence('ABSENT')}
                  className="w-full bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition shadow-sm flex items-center justify-center gap-2"
                >
                  <XCircle className="w-5 h-5" /> Absent
                </button>
              </div>
            </div>
          )}

          <div className="border-t border-gray-100 pt-4">
            <p className="text-sm font-bold text-gray-700 mb-3">Autres actions :</p>
            {isFuture && (
              <button
                onClick={() => {
                  onAnnulerSeance(selectedSeance);
                }}
                className="w-full bg-white border-2 border-red-100 text-red-600 py-3 rounded-xl font-bold hover:bg-red-50 transition shadow-sm flex items-center justify-center gap-2 mb-3"
              >
                <Trash2 className="w-5 h-5" /> Annuler la séance
              </button>
            )}
            <button
              onClick={onClose}
              className="w-full text-gray-500 py-3 font-semibold hover:text-gray-700 transition"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
