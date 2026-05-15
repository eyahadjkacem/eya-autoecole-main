import React from 'react';
import { Users, FileText, Edit, Trash2, RefreshCw } from 'lucide-react';
import { EleveDTO } from '../../../services/eleveService';
import { MobileEleveCard } from '../../mobile/MobileEleveCard';

interface ElevesTabProps {
  eleves: EleveDTO[];
  showArchivedEleves: boolean;
  setShowArchivedEleves: (show: boolean) => void;
  filterName: string;
  setFilterName: (name: string) => void;
  filterCin: string;
  setFilterCin: (cin: string) => void;
  openEditEleve: (el: EleveDTO) => void;
  handleArchiveEleve: (id: number) => void;
  handleReactivateEleve: (id: number) => void;
  onViewReleve: (id: number) => void;
  statusColor: (statut: string) => string;
}

export function ElevesTab({
  eleves, showArchivedEleves, setShowArchivedEleves,
  filterName, setFilterName, filterCin, setFilterCin,
  openEditEleve, handleArchiveEleve, handleReactivateEleve,
  onViewReleve, statusColor
}: ElevesTabProps) {
  
  const filteredEleves = eleves
    .filter(el => {
      if (showArchivedEleves) return !el.actif;
      return el.actif;
    })
    .filter(el => {
      const fullName = `${el.prenom} ${el.nom}`.toLowerCase();
      const searchName = filterName.toLowerCase();
      const searchCin = filterCin.toLowerCase();
      return fullName.includes(searchName) && el.cin.toLowerCase().includes(searchCin);
    });

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Liste des Élèves Inscrits</h2>
        <div className="flex bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setShowArchivedEleves(false)}
            className={`px-4 py-1 rounded-md text-sm font-medium transition ${!showArchivedEleves ? 'bg-white shadow text-purple-600' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Actifs
          </button>
          <button
            onClick={() => setShowArchivedEleves(true)}
            className={`px-4 py-1 rounded-md text-sm font-medium transition ${showArchivedEleves ? 'bg-white shadow text-red-600' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Archivés
          </button>
        </div>
      </div>
      
      {/* Filtres de recherche */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="relative">
          <input
            type="text"
            placeholder="Rechercher par nom ou prénom..."
            value={filterName}
            onChange={(e) => setFilterName(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
          />
          <Users className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Rechercher par CIN..."
            value={filterCin}
            onChange={(e) => setFilterCin(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
          />
          <FileText className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
        </div>
      </div>

      <div className="hidden md:block bg-white rounded-xl shadow-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Élève</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">CIN</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Contact</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Inscription</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Statut</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredEleves.map(el => (
              <tr key={el.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{el.prenom} {el.nom}</div>
                  <div className="text-xs text-gray-500">{el.email}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{el.cin}</td>
                <td className="px-6 py-4 text-sm text-gray-900">{el.telephone}</td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(el.dateInscription).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    el.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {el.actif ? 'Actif' : 'Archivé'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-center gap-2">
                    <button onClick={() => openEditEleve(el)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Modifier">
                      <Edit className="w-5 h-5" />
                    </button>
                    {el.actif ? (
                      <button onClick={() => handleArchiveEleve(el.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Archiver">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    ) : (
                      <button onClick={() => handleReactivateEleve(el.id)} className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition" title="Réactiver">
                        <RefreshCw className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredEleves.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500 italic">Aucun élève trouvé</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="md:hidden grid grid-cols-1 gap-4">
        {filteredEleves.map(el => (
          <MobileEleveCard 
            key={el.id}
            eleve={el}
            showArchived={showArchivedEleves}
            statusColor={statusColor}
            onView={(e) => onViewReleve(e.id)}
            onEdit={openEditEleve}
            onArchive={(e) => handleArchiveEleve(e.id)}
            onReactivate={handleReactivateEleve}
          />
        ))}
      </div>
    </div>
  );
}
