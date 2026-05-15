import React from 'react';
import { Calendar } from 'lucide-react';
import { SeanceCodeResponse } from '../../../services/seanceCodeService';

interface PresenceTabProps {
  seances: SeanceCodeResponse[];
  selectedSeanceId: number | null;
  setSelectedSeanceId: (id: number | null) => void;
  inscritsLoading: boolean;
  inscrits: any[];
  presences: { [key: string]: boolean };
  togglePresence: (id: string) => void;
  handleSavePresences: () => void;
}

export function PresenceTab({
  seances,
  selectedSeanceId,
  setSelectedSeanceId,
  inscritsLoading,
  inscrits,
  presences,
  togglePresence,
  handleSavePresences
}: PresenceTabProps) {
  const currentSeance = seances.find(s => s.id === selectedSeanceId);
  const isFuture = currentSeance && new Date(currentSeance.dateDebut) > new Date();

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Liste de Présence</h2>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Sélectionner le cours (Date & Heure)</label>
          <select
            value={selectedSeanceId || ''}
            onChange={(e) => setSelectedSeanceId(e.target.value ? parseInt(e.target.value) : null)}
            className="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent"
          >
            <option value="">Choisir une séance...</option>
            {seances.map((seance) => (
              <option key={seance.id} value={seance.id}>
                {new Date(seance.dateDebut).toLocaleDateString()} {new Date(seance.dateDebut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </option>
            ))}
          </select>
        </div>

        {inscritsLoading ? (
          <div className="p-8 text-center text-gray-500">Chargement des élèves...</div>
        ) : inscrits.length > 0 ? (
          <div className="space-y-3">
            {inscrits.map((inscription) => {
              const eleveData = inscription.eleve || inscription;
              return (
                <div
                  key={eleveData.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-semibold">
                      {eleveData.prenom?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {eleveData.prenom} {eleveData.nom}
                      </p>
                      <p className="text-sm text-gray-600">{eleveData.telephone}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => togglePresence(eleveData.id.toString())}
                    className={`px-6 py-2 rounded-lg font-medium transition ${presences[eleveData.id.toString()]
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                  >
                    {presences[eleveData.id.toString()] ? 'Présent' : 'Absent'}
                  </button>
                </div>
              )
            })}
          </div>
        ) : selectedSeanceId ? (
          <div className="p-8 text-center text-gray-500 italic">Aucun élève inscrit à cette séance.</div>
        ) : (
          <div className="p-8 text-center text-gray-500 italic">Veuillez sélectionner une séance pour voir la liste d'appel.</div>
        )}

        <div className="mt-6 flex flex-col gap-4">
          {isFuture ? (
            <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-r-lg">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-orange-600" />
                <p className="text-sm text-orange-700">
                  Cette séance est planifiée dans le futur. Le marquage des présences sera possible une fois la séance commencée.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex gap-4">
              <button
                onClick={handleSavePresences}
                disabled={!selectedSeanceId || inscrits.length === 0}
                className="bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition font-medium disabled:opacity-50"
              >
                Enregistrer Présences
              </button>
              <button
                onClick={() => setSelectedSeanceId(null)}
                className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition font-medium"
              >
                Annuler
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
