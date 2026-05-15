import React from 'react';
import { Modal } from '../../shared/Modal';
import { ContratDTO } from '../../../services/contratService';
import { PermisDTO } from '../../../services/permisService';
import { EmployeDTO } from '../../../services/employeService';

interface EditContratModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingContrat: ContratDTO | null;
  permisList: PermisDTO[];
  moniteurs: EmployeDTO[];
  formateurs: EmployeDTO[];
  editContratForm: any;
  setEditContratForm: (form: any) => void;
  contratLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function EditContratModal({
  isOpen, onClose, editingContrat, permisList, moniteurs, formateurs,
  editContratForm, setEditContratForm, contratLoading, onSubmit
}: EditContratModalProps) {
  const inp = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all duration-300 outline-none text-gray-700 placeholder-gray-400 shadow-sm";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Modifier le Contrat">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type de Permis</label>
            <select required value={editContratForm.permisId} onChange={e => setEditContratForm((p: any) => ({ ...p, permisId: e.target.value, moniteurId: '' }))} className={inp}>
              <option value="">Sélectionner...</option>
              {permisList.map(p => <option key={p.id} value={p.id}>{p.code} - {p.libelle}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Moniteur Conduite</label>
            <select required value={editContratForm.moniteurId} onChange={e => setEditContratForm((p: any) => ({ ...p, moniteurId: e.target.value }))} className={inp} disabled={!editContratForm.permisId}>
              <option value="">{!editContratForm.permisId ? "Choisir d'abord un permis" : "Sélectionner..."}</option>
              {(() => {
                const selectedP = permisList.find(p => String(p.id) === String(editContratForm.permisId));
                if (!selectedP) return [];
                return moniteurs.filter(m => m.actif !== false && m.specialites?.includes(selectedP.libelle));
              })().map(m => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
            </select>
            {editingContrat?.moniteurId && editContratForm.moniteurId !== String(editingContrat.moniteurId) && (
              <p className="mt-1 text-[10px] text-amber-600 font-medium">⚠️ Le changement de moniteur annulera toutes les séances de conduite futures.</p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Formateur Code</label>
            <select value={editContratForm.formateurCodeId} onChange={e => setEditContratForm((p: any) => ({ ...p, formateurCodeId: e.target.value }))} className={inp}>
              <option value="">Optionnel</option>
              {formateurs.map(f => <option key={f.id} value={f.id}>{f.prenom} {f.nom}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tarif Conduite (TND)</label>
            <input type="number" step="0.001" value={editContratForm.tarifConduite} onChange={e => setEditContratForm((p: any) => ({ ...p, tarifConduite: e.target.value }))} className={inp} />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800">Annuler</button>
          <button type="submit" disabled={contratLoading} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
            {contratLoading ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
