import React from 'react';
import { Calendar, Clock, CheckCircle, XCircle, Edit2, AlertCircle } from 'lucide-react';
import { DemandeSeanceDTO } from '../../../services/demandeSeanceService';

interface DemandesTabProps {
  demandesEnAttente: DemandeSeanceDTO[];
  onApprouver: (id: number) => void;
  onModifier: (demande: DemandeSeanceDTO) => void;
  onRefuser: (id: number) => void;
}

export function DemandesTab({ 
  demandesEnAttente, 
  onApprouver, 
  onModifier, 
  onRefuser 
}: DemandesTabProps) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Demandes de séances</h2>
      {demandesEnAttente.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border-2 border-dashed border-gray-200">
          <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Aucune demande en attente</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {demandesEnAttente.map((demande) => (
            <div key={demande.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition group">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 md:w-14 h-12 md:h-14 bg-green-50 rounded-full flex items-center justify-center text-green-600 font-bold text-lg md:text-xl border border-green-100">
                  {demande.eleveNom.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-gray-900 group-hover:text-green-600 transition">{demande.eleveNom}</p>
                  <p className="text-sm text-gray-500">Demande du {new Date(demande.dateDemande).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 text-green-600" />
                  <span className="font-medium">{new Date(demande.dateSeanceDemandee).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Clock className="w-4 h-4 text-green-600" />
                  <span className="font-medium">{demande.dateSeanceDemandee.split('T')[1].substring(0, 5)}</span>
                </div>
                {demande.commentaire && (
                  <p className="mt-3 text-xs text-gray-500 italic">"{demande.commentaire}"</p>
                )}
              </div>

              {demande.solde < 0 && (
                <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-700 animate-pulse">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <div className="text-xs">
                    <p className="font-bold uppercase tracking-wider">Attention : Élève en dette</p>
                    <p className="font-medium">Solde actuel : {demande.solde} TND</p>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <button
                  onClick={() => onApprouver(demande.id)}
                  className="flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-lg hover:bg-green-700 transition font-medium shadow-sm"
                >
                  <CheckCircle className="w-4 h-4" />
                  Approuver
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onModifier(demande)}
                    className="flex items-center justify-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-100 transition text-sm font-medium"
                  >
                    <Edit2 className="w-4 h-4" />
                    Modifier
                  </button>
                  <button
                    onClick={() => onRefuser(demande.id)}
                    className="flex items-center justify-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition text-sm font-medium"
                  >
                    <XCircle className="w-4 h-4" />
                    Refuser
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
