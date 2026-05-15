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
  const inp = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 transition-all duration-300 outline-none text-gray-700 placeholder-gray-400 shadow-sm";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Modifier ${editingContrat?.numeroContrat || ''}`}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">Élève: <strong>{editingContrat?.eleveNom}</strong></div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Type de Permis *</label>
          <select required value={editContratForm.permisId} onChange={e => setEditContratForm((p: any) => ({ ...p, permisId: e.target.value, moniteurId: '' }))} className={inp}>
            <option value="">Sélectionner...</option>
            {permisList.map(p => <option key={p.id} value={p.id}>{p.libelle}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Moniteur (Conduite) *</label>
          <select required value={editContratForm.moniteurId} onChange={e => setEditContratForm((p: any) => ({ ...p, moniteurId: e.target.value }))} className={inp} disabled={!editContratForm.permisId}>
            <option value="">{!editContratForm.permisId ? "Sélectionnez d'abord un permis" : "Sélectionner..."}</option>
            {(() => {
              const selectedP = permisList.find(p => String(p.id) === String(editContratForm.permisId));
              if (!selectedP) return [];
              return moniteurs.filter(m => m.actif !== false && m.specialites?.includes(selectedP.libelle));
            })().map(m => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Formateur Code</label>
          <select value={editContratForm.formateurCodeId} onChange={e => setEditContratForm((p: any) => ({ ...p, formateurCodeId: e.target.value }))} className={inp}>
            <option value="">(Optionnel)</option>
            {formateurs.filter(f => f.actif !== false).map(f => <option key={f.id} value={f.id}>{f.prenom} {f.nom}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tarif Conduite (TND/séance) *</label>
            <input type="number" step="0.001" required value={editContratForm.tarifConduite} onChange={e => setEditContratForm((p: any) => ({ ...p, tarifConduite: e.target.value }))} className={inp} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tarif Code (TND/séance) *</label>
            <input type="number" step="0.001" required value={editContratForm.tarifCode} onChange={e => setEditContratForm((p: any) => ({ ...p, tarifCode: e.target.value }))} className={inp} />
          </div>
        </div>
        <div className="flex gap-3 pt-4">
          <button type="submit" disabled={contratLoading} className="flex-1 bg-purple-600 text-white py-2.5 rounded-lg hover:bg-purple-700 transition font-medium disabled:opacity-50">
            {contratLoading ? 'Enregistrement...' : 'Enregistrer'}
          </button>
          <button type="button" onClick={onClose} className="px-6 bg-gray-200 text-gray-700 py-2.5 rounded-lg hover:bg-gray-300 transition font-medium">
            Annuler
          </button>
        </div>
      </form>
    </Modal>
  );
}
