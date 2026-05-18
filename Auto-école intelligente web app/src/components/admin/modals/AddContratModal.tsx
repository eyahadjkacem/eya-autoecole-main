import React from 'react';
import { Modal } from '../../shared/Modal';
import { EleveDTO } from '../../../services/eleveService';
import { PermisDTO } from '../../../services/permisService';
import { EmployeDTO } from '../../../services/employeService';

interface AddContratModalProps {
  isOpen: boolean;
  onClose: () => void;
  eleves: EleveDTO[];
  permisList: PermisDTO[];
  moniteurs: EmployeDTO[];
  formateurs: EmployeDTO[];
  contratForm: any;
  setContratForm: (form: any) => void;
  contratLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function AddContratModal({
  isOpen, onClose, eleves, permisList, moniteurs, formateurs,
  contratForm, setContratForm, contratLoading, onSubmit
}: AddContratModalProps) {
  const inp = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all duration-300 outline-none text-gray-700 placeholder-gray-400 shadow-sm";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Créer un Nouveau Contrat">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sélectionner l'Élève</label>
          <select required value={contratForm.eleveId} onChange={e => {
            const selectedId = e.target.value;
            const eleve = eleves.find(el => String(el.id) === selectedId);
            setContratForm((p: any) => ({ 
              ...p, 
              eleveId: selectedId,
              dateObtentionPermisB: eleve?.dateObtentionPermisB ? eleve.dateObtentionPermisB.split('T')[0] : ''
            }));
          }} className={inp}>
            <option value="">Choisir un élève...</option>
            {eleves.map(el => <option key={el.id} value={el.id}>{el.prenom} {el.nom}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type de Permis</label>
            <select required value={contratForm.permisId} onChange={e => setContratForm((p: any) => ({ ...p, permisId: e.target.value, moniteurId: '' }))} className={inp}>
              <option value="">Sélectionner...</option>
              {permisList.map(p => <option key={p.id} value={p.id}>{p.code} - {p.libelle}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Moniteur Conduite</label>
            <select required value={contratForm.moniteurId} onChange={e => setContratForm((p: any) => ({ ...p, moniteurId: e.target.value }))} className={inp} disabled={!contratForm.permisId}>
              <option value="">{!contratForm.permisId ? "Choisir d'abord un permis" : "Sélectionner..."}</option>
              {(() => {
                const selectedP = permisList.find(p => String(p.id) === String(contratForm.permisId));
                if (!selectedP) return [];
                return moniteurs.filter(m => m.actif !== false && m.specialites?.includes(selectedP.libelle));
              })().map(m => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Formateur Code</label>
            <select value={contratForm.formateurCodeId} onChange={e => setContratForm((p: any) => ({ ...p, formateurCodeId: e.target.value }))} className={inp}>
              <option value="">Optionnel</option>
              {formateurs.map(f => <option key={f.id} value={f.id}>{f.prenom} {f.nom}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tarif Conduite (TND)</label>
            <input type="number" step="0.001" value={contratForm.tarifConduite} onChange={e => setContratForm((p: any) => ({ ...p, tarifConduite: e.target.value }))} className={inp} />
          </div>
        </div>
        {(() => {
          const selectedP = permisList.find(p => String(p.id) === String(contratForm.permisId));
          const isHeavy = selectedP && selectedP.code && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedP.code.toUpperCase());
          if (!isHeavy) return null;

          const selectedEleve = eleves.find(el => String(el.id) === String(contratForm.eleveId));
          const isDatePrefilled = !!(selectedEleve && selectedEleve.dateObtentionPermisB);

          return (
            <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 mt-4">
              <h4 className="text-sm font-bold text-yellow-800 mb-3 flex items-center gap-2">Permis B préalable obligatoire</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-yellow-800 mb-1">Date d'obtention *</label>
                  <input type="date" value={contratForm.dateObtentionPermisB} onChange={e => setContratForm((p: any) => ({ ...p, dateObtentionPermisB: e.target.value }))} required
                    disabled={isDatePrefilled}
                    className={`w-full px-4 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-600 focus:border-transparent outline-none transition-all ${isDatePrefilled ? 'bg-yellow-100/50 cursor-not-allowed text-yellow-900/60' : 'bg-white'}`} />
                </div>
              </div>
            </div>
          );
        })()}
        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800">Annuler</button>
          <button type="submit" disabled={contratLoading} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
            {contratLoading ? 'Création...' : 'Créer Contrat'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
