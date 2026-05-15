import React from 'react';
import { Calendar, Clock, MapPin, Users, CheckCircle, XCircle } from 'lucide-react';
import { Modal } from '../../shared/Modal';

interface CodeSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCodeSeance: any;
  mesInscriptionsCode: any[];
  handleInscrireCode: (id: number) => Promise<void>;
  handleDesinscrireCode: (id: number) => Promise<void>;
}

export const CodeSessionModal: React.FC<CodeSessionModalProps> = ({
  isOpen,
  onClose,
  selectedCodeSeance,
  mesInscriptionsCode,
  handleInscrireCode,
  handleDesinscrireCode
}) => {
  if (!selectedCodeSeance) return null;

  const isInscrit = mesInscriptionsCode.some(insc => insc.id === selectedCodeSeance.id);
  const isFull = (selectedCodeSeance.capaciteMax || 0) > 0 && (selectedCodeSeance.nbInscrits || 0) >= (selectedCodeSeance.capaciteMax || 0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Détails de la séance de code">
      <div className="space-y-6">
        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isInscrit ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-black text-gray-900">{selectedCodeSeance.title}</h4>
            <p className="text-xs text-gray-500">{new Date(selectedCodeSeance.start).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl">
            <Clock className="w-4 h-4 text-cyan-600" />
            <div className="text-[11px] font-bold text-gray-700">
              {new Date(selectedCodeSeance.start).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} — {new Date(selectedCodeSeance.end).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl">
            <MapPin className="w-4 h-4 text-cyan-600" />
            <div className="text-[11px] font-bold text-gray-700">Salle de code</div>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span className="text-xs font-bold text-blue-700">Places disponibles</span>
          </div>
          <div className="text-right">
            <span className="text-lg font-black text-blue-800">
              {selectedCodeSeance.nbInscrits || 0} / {selectedCodeSeance.capaciteMax || '∞'}
            </span>
          </div>
        </div>

        {isInscrit ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-xl justify-center text-xs font-bold">
              <CheckCircle className="w-4 h-4" />
              VOUS ÊTES INSCRIT À CETTE SÉANCE
            </div>
            <button 
              onClick={() => { handleDesinscrireCode(selectedCodeSeance.id); onClose(); }}
              className="w-full bg-red-50 text-red-600 py-3 rounded-xl font-bold text-xs hover:bg-red-100 transition border border-red-100"
            >
              SE DÉSINSCRIRE
            </button>
          </div>
        ) : (
          <button 
            onClick={() => { handleInscrireCode(selectedCodeSeance.id); onClose(); }}
            disabled={isFull}
            className={`w-full py-4 rounded-2xl font-black text-sm transition shadow-lg active:scale-95 flex items-center justify-center gap-2 ${isFull ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-100'}`}
          >
            {isFull ? (
              <>
                <XCircle className="w-5 h-5" />
                SÉANCE COMPLÈTE
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                S'INSCRIRE À LA SÉANCE
              </>
            )}
          </button>
        )}
      </div>
    </Modal>
  );
};
