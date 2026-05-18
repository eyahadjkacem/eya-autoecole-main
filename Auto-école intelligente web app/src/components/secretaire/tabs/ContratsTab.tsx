import React from 'react';
import { Plus, Edit, XCircle, Archive } from 'lucide-react';
import { ContratDTO } from '../../../services/contratService';
import { MobileContratCard } from '../../mobile/MobileContratCard';

interface ContratsTabProps {
  contrats: ContratDTO[];
  setShowAddContrat: (show: boolean) => void;
  openEditContrat: (c: ContratDTO) => void;
  handleTerminate: (id: number) => void;
  handleArchive: (id: number) => void;
}

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'EN_FORMATION': return 'En Formation';
    case 'CODE_REUSSI': return 'Code Réussi';
    case 'CIRCULATION_REUSSIE': return 'Circulation Réussie';
    case 'PARK_REUSSI': return 'Park Réussi';
    case 'PERMIS_OBTENU': return 'Permis Obtenu';
    case 'ANNULE': return 'Annulé';
    case 'ARCHIVE': return 'Archivé';
    default: return status;
  }
};

const getStatusColorClass = (status: string) => {
  switch (status) {
    case 'EN_FORMATION': return 'bg-blue-50 text-blue-700 border border-blue-200';
    case 'CODE_REUSSI': return 'bg-indigo-50 text-indigo-700 border border-indigo-200';
    case 'CIRCULATION_REUSSIE': return 'bg-cyan-50 text-cyan-700 border border-cyan-200';
    case 'PARK_REUSSI': return 'bg-amber-50 text-amber-700 border border-amber-200';
    case 'PERMIS_OBTENU': return 'bg-green-50 text-green-700 border border-green-200';
    case 'ANNULE': return 'bg-red-50 text-red-700 border border-red-200';
    case 'ARCHIVE': return 'bg-gray-50 text-gray-700 border border-gray-200';
    default: return 'bg-gray-50 text-gray-600';
  }
};

export function ContratsTab({
  contrats, setShowAddContrat, openEditContrat, handleTerminate, handleArchive
}: ContratsTabProps) {
  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Gestion des Contrats</h2>
        <button onClick={() => setShowAddContrat(true)} className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition">
          <Plus className="w-5 h-5" />Nouveau Contrat
        </button>
      </div>

      <div className="hidden md:block bg-white rounded-xl shadow-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">N° Contrat</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Élève</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Formateurs</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Permis</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tarifs</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Séances</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Total</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Statut</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {contrats.map(c => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">{c.numeroContrat}</td>
                <td className="px-6 py-4 text-sm text-gray-900">{c.eleveNom}</td>
                <td className="px-6 py-4 text-xs text-gray-900">
                  <p><span className="font-semibold">Conduite:</span> {c.moniteurNom || '-'}</p>
                  <p><span className="font-semibold">Code:</span> {c.formateurCodeNom || '-'}</p>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{c.permisLibelle}</td>
                <td className="px-6 py-4 text-xs text-gray-600">
                  <p>Conduite: {c.tarifSeanceConduite} TND/séance</p>
                  <p>Code: {c.tarifSeanceCode} TND/séance</p>
                </td>
                <td className="px-6 py-4 text-xs text-gray-600">
                  <p>{c.nbSeancesConduite} conduite ({c.totalConduite} TND)</p>
                  <p>{c.nbSeancesCode} code ({c.totalCode} TND)</p>
                  {c.totalExamens > 0 && <p>Examens: {c.totalExamens} TND</p>}
                </td>
                <td className="px-6 py-4 font-bold text-gray-900">{c.montantTotal} TND</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColorClass(c.statut)}`}>
                    {getStatusLabel(c.statut)}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    {!c.termine && (
                      <>
                        <button onClick={() => openEditContrat(c)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Modifier">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleTerminate(c.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Terminer">
                          <XCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    {c.statut !== 'ARCHIVE' && (
                      <button onClick={() => handleArchive(c.id)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition" title="Archiver">
                        <Archive className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {contrats.length === 0 && (
              <tr><td colSpan={9} className="px-6 py-8 text-center text-gray-500 italic">Aucun contrat trouvé</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="md:hidden grid grid-cols-1 gap-4">
        {contrats.map(c => (
          <MobileContratCard 
            key={c.id}
            contrat={c}
            onEdit={openEditContrat}
            onTerminate={handleTerminate}
          />
        ))}
      </div>
    </div>
  );
}
