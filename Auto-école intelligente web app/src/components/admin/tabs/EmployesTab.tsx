import React from 'react';
import { Plus, Eye, Edit, Trash2, RefreshCw } from 'lucide-react';
import { EmployeDTO } from '../../../services/employeService';
import { MobileEmployeCard } from '../../mobile/MobileEmployeCard';

interface EmployesTabProps {
  moniteurs: EmployeDTO[];
  formateurs: EmployeDTO[];
  secretaires: EmployeDTO[];
  showArchived: boolean;
  setShowArchived: (s: boolean) => void;
  setShowAddEmploye: (s: boolean) => void;
  setSelectedEmploye: (e: EmployeDTO) => void;
  setShowViewEmploye: (s: boolean) => void;
  setShowEditEmploye: (s: boolean) => void;
  setShowDeactivateEmploye: (s: boolean) => void;
  handleReactivate: (id: number, role: string) => void;
}

export function EmployesTab({
  moniteurs, formateurs, secretaires, showArchived, setShowArchived, setShowAddEmploye,
  setSelectedEmploye, setShowViewEmploye, setShowEditEmploye, setShowDeactivateEmploye, handleReactivate
}: EmployesTabProps) {
  const renderList = (title: string, list: EmployeDTO[], role: 'MONITEUR' | 'FORMATEUR' | 'SECRETAIRE', bgColor: string, textColor: string) => (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">{title}</h3>
      <div className="hidden md:block space-y-3">
        {list.map((emp) => (
          <div key={emp.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 ${bgColor} rounded-full flex items-center justify-center ${textColor} font-semibold text-lg`}>
                {emp.prenom.charAt(0)}
              </div>
              <div>
                <p className="font-medium text-gray-900">{emp.prenom} {emp.nom}</p>
                <p className="text-sm text-gray-600">{emp.email}</p>
                <p className="text-sm text-gray-600">{emp.telephone}</p>
              </div>
            </div>
            <div className="text-right">
              {role === 'MONITEUR' && <p className="text-sm text-gray-600">{emp.specialites?.join(', ') || '-'}</p>}
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => { setSelectedEmploye(emp); setShowViewEmploye(true); }} className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition" title="Voir fiche"><Eye className="w-4 h-4" /></button>
              {!showArchived ? (
                <>
                  <button onClick={() => { setSelectedEmploye(emp); setShowEditEmploye(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Modifier"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => { setSelectedEmploye(emp); setShowDeactivateEmploye(true); }} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Désactiver"><Trash2 className="w-4 h-4" /></button>
                </>
              ) : (
                <button onClick={() => handleReactivate(emp.id, role)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Réactiver"><RefreshCw className="w-4 h-4" /></button>
              )}
            </div>
          </div>
        ))}
        {list.length === 0 && <p className="text-gray-500 text-center py-4 italic">Aucun employé dans cette catégorie</p>}
      </div>
      <div className="md:hidden grid grid-cols-1 gap-4">
        {list.map((emp) => (
          <MobileEmployeCard 
            key={emp.id} employe={emp} roleType={role} showArchived={showArchived}
            onView={(e) => { setSelectedEmploye(e); setShowViewEmploye(true); }}
            onEdit={(e) => { setSelectedEmploye(e); setShowEditEmploye(true); }}
            onDeactivate={(e) => { setSelectedEmploye(e); setShowDeactivateEmploye(true); }}
            onReactivate={handleReactivate}
          />
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-900">Gestion des Employés</h2>
          <div className="flex bg-gray-100 p-1 rounded-lg self-start sm:self-auto">
            <button onClick={() => setShowArchived(false)} className={`px-4 py-1 rounded-md text-sm font-medium transition ${!showArchived ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}>Actifs</button>
            <button onClick={() => setShowArchived(true)} className={`px-4 py-1 rounded-md text-sm font-medium transition ${showArchived ? 'bg-white shadow text-red-600' : 'text-gray-600 hover:text-gray-900'}`}>Archivés</button>
          </div>
        </div>
        {!showArchived && (
          <button onClick={() => setShowAddEmploye(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <Plus className="w-5 h-5" />Ajouter Employé
          </button>
        )}
      </div>

      <div className="space-y-6">
        {renderList("Moniteurs de Conduite", moniteurs, "MONITEUR", "bg-green-100", "text-green-600")}
        {renderList("Formateurs Code", formateurs, "FORMATEUR", "bg-orange-100", "text-orange-600")}
        {renderList("Secrétaires", secretaires, "SECRETAIRE", "bg-purple-100", "text-purple-600")}
      </div>
    </div>
  );
}
