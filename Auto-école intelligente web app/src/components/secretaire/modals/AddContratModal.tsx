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
  const inp = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 transition-all duration-300 outline-none text-gray-700 placeholder-gray-400 shadow-sm";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Nouveau Contrat">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Élève *</label>
          <select required value={contratForm.eleveId} onChange={e => {
            const selectedId = e.target.value;
            const eleve = eleves.find(el => String(el.id) === selectedId);
            setContratForm((p: any) => ({ 
              ...p, 
              eleveId: selectedId,
              dateObtentionPermisB: eleve?.dateObtentionPermisB ? eleve.dateObtentionPermisB.split('T')[0] : ''
            }));
          }} className={inp}>
            <option value="">Sélectionner...</option>
            {eleves.map(el => <option key={el.id} value={el.id}>{el.prenom} {el.nom} (CIN: {el.cin})</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Type de Permis *</label>
          <select required value={contratForm.permisId} onChange={e => setContratForm((p: any) => ({ ...p, permisId: e.target.value, moniteurId: '' }))} className={inp}>
            <option value="">Sélectionner...</option>
            {permisList.map(p => <option key={p.id} value={p.id}>{p.libelle}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Moniteur (Conduite) *</label>
          <select required value={contratForm.moniteurId} onChange={e => setContratForm((p: any) => ({ ...p, moniteurId: e.target.value }))} className={inp} disabled={!contratForm.permisId}>
            <option value="">{!contratForm.permisId ? "Sélectionnez d'abord un permis" : "Sélectionner..."}</option>
            {(() => {
              const selectedP = permisList.find(p => String(p.id) === String(contratForm.permisId));
              if (!selectedP) return [];
              return moniteurs.filter(m => m.actif !== false && m.specialites?.includes(selectedP.libelle));
            })().map(m => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Formateur Code</label>
          <select value={contratForm.formateurCodeId} onChange={e => setContratForm((p: any) => ({ ...p, formateurCodeId: e.target.value }))} className={inp}>
            <option value="">(Optionnel)</option>
            {formateurs.filter(f => f.actif !== false).map(f => <option key={f.id} value={f.id}>{f.prenom} {f.nom}</option>)}
          </select>
        </div>

        {(() => {
          const selectedP = permisList.find(p => String(p.id) === String(contratForm.permisId));
          const isHeavy = selectedP && selectedP.code && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedP.code.toUpperCase());
          if (!isHeavy) return null;
          
          const selectedEleve = eleves.find(el => String(el.id) === String(contratForm.eleveId));
          const isDatePrefilled = !!(selectedEleve && selectedEleve.dateObtentionPermisB);

          return (
            <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 mt-4">
              <h4 className="text-sm font-bold text-yellow-800 mb-3 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Permis B préalable obligatoire
              </h4>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-yellow-800 mb-1">Date d'obtention *</label>
                  <input type="date" value={contratForm.dateObtentionPermisB} onChange={e => setContratForm((p: any) => ({ ...p, dateObtentionPermisB: e.target.value }))} required
                    disabled={isDatePrefilled}
                    className={`w-full px-4 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-600 focus:border-transparent outline-none transition-all ${isDatePrefilled ? 'bg-yellow-100/50 cursor-not-allowed text-yellow-900/60' : 'bg-white'}`} />
                </div>
              </div>
              <p className="text-sm text-yellow-700 mt-3 font-medium">Le candidat doit détenir le permis B depuis au moins 2 ans.</p>
            </div>
          );
        })()}
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tarif Conduite (TND/séance) *</label>
            <input type="number" step="0.001" required value={contratForm.tarifConduite} onChange={e => setContratForm((p: any) => ({ ...p, tarifConduite: e.target.value }))} className={inp} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tarif Code (TND/séance) *</label>
            <input type="number" step="0.001" required value={contratForm.tarifCode} onChange={e => setContratForm((p: any) => ({ ...p, tarifCode: e.target.value }))} className={inp} />
          </div>
        </div>
        
        <div className="flex gap-3 pt-4">
          <button type="submit" disabled={contratLoading} className="flex-1 bg-purple-600 text-white py-2.5 rounded-lg hover:bg-purple-700 transition font-medium disabled:opacity-50">
            {contratLoading ? 'Création...' : 'Créer Contrat'}
          </button>
          <button type="button" onClick={onClose} className="px-6 bg-gray-200 text-gray-700 py-2.5 rounded-lg hover:bg-gray-300 transition font-medium">
            Annuler
          </button>
        </div>
      </form>
    </Modal>
  );
}
