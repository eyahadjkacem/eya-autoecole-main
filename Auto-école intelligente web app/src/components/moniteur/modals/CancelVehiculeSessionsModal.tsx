import React from 'react';
import { AlertCircle, XCircle, Clock, Loader2 } from 'lucide-react';
import { Modal } from '../../shared/Modal';

interface CancelVehiculeSessionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  upcomingSessions: any[];
  onCancelAll: () => void;
  loading: boolean;
}

export function CancelVehiculeSessionsModal({
  isOpen,
  onClose,
  upcomingSessions,
  onCancelAll,
  loading
}: CancelVehiculeSessionsModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Séances à annuler">
      <div className="space-y-6 flex flex-col max-h-[70vh]">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-100 rounded-xl text-red-600">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Séances impactées</h3>
            <p className="text-sm text-gray-500">Le véhicule est hors service. Veuillez annuler les séances suivantes.</p>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 pr-2 space-y-3">
          {upcomingSessions.map((seance) => (
            <div key={seance.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex flex-col items-center justify-center border border-gray-100">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">{new Date(seance.dateDebut).toLocaleDateString('fr-FR', { month: 'short' })}</span>
                  <span className="text-lg font-black text-gray-900 leading-none">{new Date(seance.dateDebut).getDate()}</span>
                </div>
                <div>
                  <p className="font-bold text-gray-900">{seance.eleveNom}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-green-600" />
                    {new Date(seance.dateDebut).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </div>
          ))}
          {upcomingSessions.length === 0 && (
            <p className="text-center py-8 text-gray-500 italic">Aucune séance à venir n'est impactée.</p>
          )}
        </div>

        <div className="flex gap-3 pt-4 border-t border-gray-100">
          <button
            onClick={onCancelAll}
            disabled={loading || upcomingSessions.length === 0}
            className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <XCircle className="w-5 h-5" />}
            Tout annuler
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-200 transition"
          >
            Fermer
          </button>
        </div>
      </div>
    </Modal>
  );
}
