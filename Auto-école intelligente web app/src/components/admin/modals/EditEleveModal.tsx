import { useState, useEffect } from 'react';
import { Modal } from '../../shared/Modal';
import { eleveService, EleveDTO } from '../../../services/eleveService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  eleve: EleveDTO | null;
}

export function EditEleveModal({ isOpen, onClose, onSuccess, eleve }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    cin: '', prenom: '', nom: '', telephone: '', email: '',
    dateNaissance: '', adresse: '',
    dateObtentionPermisB: '',
    login: '',
    motDePasse: '',
  });

  useEffect(() => {
    if (eleve && isOpen) {
      setForm({
        cin: eleve.cin || '',
        prenom: eleve.prenom || '',
        nom: eleve.nom || '',
        telephone: eleve.telephone || '',
        email: eleve.email || '',
        dateNaissance: eleve.dateNaissance || '',
        adresse: eleve.adresse || '',
        dateObtentionPermisB: eleve.dateObtentionPermisB || '',
        login: '',
        motDePasse: '',
      });
      setError('');
    }
  }, [eleve, isOpen]);

  if (!eleve) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.cin && (form.cin.length !== 8 || !/^\d{8}$/.test(form.cin))) {
      setError('Le CIN doit comporter exactement 8 chiffres.');
      return;
    }
    if (form.telephone && (form.telephone.length !== 8 || !/^\d{8}$/.test(form.telephone))) {
      setError('Le numéro de téléphone doit comporter exactement 8 chiffres.');
      return;
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('L\'adresse email est invalide.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        login: form.login || 'unchanged',
        motDePasse: form.motDePasse || 'unchanged'
      };
      await eleveService.update(eleve.id, payload);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la modification');
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const isReadOnly = eleve.statut === 'PERMIS_OBTENU' || eleve.statut === 'ARCHIVE';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isReadOnly ? 'Dossier en lecture seule' : 'Modifier Élève'}>
      {isReadOnly && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-lg text-sm">
          {eleve.statut === 'PERMIS_OBTENU'
            ? 'Cet élève a obtenu son permis. Le dossier ne peut plus être modifié.'
            : 'Ce dossier est archivé et ne peut plus être modifié.'}
        </div>
      )}
      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
            <input type="text" value={form.prenom} onChange={set('prenom')} disabled={isReadOnly} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
            <input type="text" value={form.nom} onChange={set('nom')} disabled={isReadOnly} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CIN (8 chiffres) *</label>
            <input type="text" value={form.cin} onChange={set('cin')} disabled={isReadOnly} required maxLength={8}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone (8 chiffres)</label>
            <input type="tel" value={form.telephone} onChange={set('telephone')} disabled={isReadOnly} maxLength={8}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input type="email" value={form.email} onChange={set('email')} disabled={isReadOnly}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date de Naissance</label>
            <input type="date" value={form.dateNaissance} onChange={set('dateNaissance')} disabled={isReadOnly}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
            <input type="text" value={form.adresse} onChange={set('adresse')} disabled={isReadOnly}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date Permis B (si applicable)</label>
            <input type="date" value={form.dateObtentionPermisB} onChange={set('dateObtentionPermisB')} disabled={isReadOnly}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Identifiant (Login)</label>
            <input type="text" value={form.login} onChange={set('login')} disabled={isReadOnly}
              placeholder="Inchangé si vide"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
            <input type="password" value={form.motDePasse} onChange={set('motDePasse')} disabled={isReadOnly}
              placeholder="Inchangé si vide"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500" />
          </div>
        </div>
        <div className="flex gap-3 pt-4">
          {!isReadOnly && (
            <button type="submit" disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50">
              {loading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          )}
          <button type="button" onClick={onClose}
            className={`${isReadOnly ? 'flex-1' : ''} px-6 bg-gray-200 text-gray-700 py-2.5 rounded-lg hover:bg-gray-300 transition font-medium`}>
            {isReadOnly ? 'Fermer' : 'Annuler'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
