import React from 'react';
import { X } from 'lucide-react';
import { Modal } from '../../shared/Modal';

interface EleveDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedEleve: any;
}

export function EleveDetailsModal({ isOpen, onClose, selectedEleve }: EleveDetailsModalProps) {
  if (!selectedEleve) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-300">
        <div className="bg-gradient-to-br from-orange-600 to-orange-500 p-8 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-6 right-6 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-orange-600 text-3xl font-black shadow-xl mb-4 border-4 border-white/20">
              {selectedEleve.prenom?.charAt(0)}
            </div>
            <h2 className="text-2xl font-black">{selectedEleve.prenom} {selectedEleve.nom}</h2>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase mb-1">Téléphone</p>
              <p className="text-gray-900 font-semibold">{selectedEleve.telephone}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase mb-1">E-mail</p>
              <p className="text-gray-900 font-semibold truncate">{selectedEleve.email || '—'}</p>
            </div>
          </div>

          <div className="p-6 bg-orange-50/50 rounded-2xl border border-orange-100">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-gray-900">Statut de Formation</h4>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">En cours</span>
            </div>
            <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
              <div className="bg-orange-500 h-full w-2/3" />
            </div>
            <p className="text-xs text-gray-500 mt-2 font-medium">Progression globale estimée : 65%</p>
          </div>

          <button
            onClick={onClose}
            className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition shadow-xl shadow-gray-200"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
