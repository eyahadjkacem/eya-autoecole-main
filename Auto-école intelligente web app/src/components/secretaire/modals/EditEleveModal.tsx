import React from 'react';
import { Modal } from '../../shared/Modal';

interface EditEleveModalProps {
  isOpen: boolean;
  onClose: () => void;
  editEleveForm: any;
  setEditEleveForm: (form: any) => void;
  eleveLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function EditEleveModal({
  isOpen, onClose, editEleveForm, setEditEleveForm, eleveLoading, onSubmit
}: EditEleveModalProps) {
  const inp = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 transition-all duration-300 outline-none text-gray-700 placeholder-gray-400 shadow-sm";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Modifier les Informations de l'Élève">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
            <input type="text" value={editEleveForm.prenom} onChange={e => setEditEleveForm((p: any) => ({ ...p, prenom: e.target.value }))} className={inp} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
            <input type="text" value={editEleveForm.nom} onChange={e => setEditEleveForm((p: any) => ({ ...p, nom: e.target.value }))} className={inp} required />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">CIN (8 chiffres) *</label>
          <input type="text" value={editEleveForm.cin} onChange={e => setEditEleveForm((p: any) => ({ ...p, cin: e.target.value }))} className={inp} required maxLength={8} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone (8 chiffres)</label>
            <input type="text" value={editEleveForm.telephone} onChange={e => setEditEleveForm((p: any) => ({ ...p, telephone: e.target.value }))} className={inp} maxLength={8} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" value={editEleveForm.email} onChange={e => setEditEleveForm((p: any) => ({ ...p, email: e.target.value }))} className={inp} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
          <input type="text" value={editEleveForm.adresse} onChange={e => setEditEleveForm((p: any) => ({ ...p, adresse: e.target.value }))} className={inp} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date de Naissance</label>
          <input type="date" value={editEleveForm.dateNaissance} onChange={e => setEditEleveForm((p: any) => ({ ...p, dateNaissance: e.target.value }))} className={inp} />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800">Annuler</button>
          <button type="submit" disabled={eleveLoading} className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition">
            {eleveLoading ? 'Enregistrement...' : 'Enregistrer les Modifications'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
