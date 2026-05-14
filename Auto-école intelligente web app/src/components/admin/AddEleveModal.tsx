import { useState, useEffect } from 'react';
import { Modal } from '../shared/Modal';
import { inscriptionService } from '../../services/eleveService';
import { employeService, EmployeDTO } from '../../services/employeService';
import { permisService, PermisDTO } from '../../services/permisService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddEleveModal({ isOpen, onClose, onSuccess }: Props) {
  const [moniteurs, setMoniteurs] = useState<EmployeDTO[]>([]);
  const [formateurs, setFormateurs] = useState<EmployeDTO[]>([]);
  const [permisList, setPermisList] = useState<PermisDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    prenom: '', nom: '', cin: '', telephone: '', email: '',
    dateNaissance: '', adresse: '', login: '', motDePasse: '',
    moniteurId: '', formateurCodeId: '', permisId: '',
    montantTotal: '1500', avance: '',
    dateObtentionPermisB: '', numeroPermisB: ''
  });

  useEffect(() => {
    if (isOpen) {
      employeService.getMoniteurs().then(r => setMoniteurs(r.content));
      employeService.getFormateurs().then(r => setFormateurs(r.content));
      permisService.getAll().then(setPermisList);
    }
  }, [isOpen]);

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

    // Age Validation
    const selectedPermis = permisList.find(p => String(p.id) === String(form.permisId));
    if (form.dateNaissance && selectedPermis) {
      const birthDate = new Date(form.dateNaissance);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      if (selectedPermis.ageMinimum && age < selectedPermis.ageMinimum) {
        setError(`L'élève n'a pas l'âge légal requis (${selectedPermis.ageMinimum} ans minimum) pour le permis ${selectedPermis.libelle}.`);
        return;
      }
    }

    const isPermisLourd = selectedPermis && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedPermis.code.toUpperCase());

    setLoading(true);
    try {
      await inscriptionService.inscrire({
        prenom: form.prenom, nom: form.nom, cin: form.cin,
        telephone: form.telephone, email: form.email,
        dateNaissance: form.dateNaissance || undefined,
        adresse: form.adresse,
        login: form.login, motDePasse: form.motDePasse,
        moniteurId: Number(form.moniteurId),
        formateurCodeId: form.formateurCodeId ? Number(form.formateurCodeId) : undefined,
        permisId: Number(form.permisId),
        montantTotal: form.montantTotal ? Number(form.montantTotal) : undefined,
        avance: form.avance ? Number(form.avance) : undefined,
        dateObtentionPermisB: isPermisLourd && form.dateObtentionPermisB ? form.dateObtentionPermisB : undefined,
        numeroPermisB: isPermisLourd && form.numeroPermisB ? form.numeroPermisB : undefined,
      } as any);
      onSuccess();
      onClose();
      setForm({ prenom: '', nom: '', cin: '', telephone: '', email: '', dateNaissance: '', adresse: '', login: '', motDePasse: '', moniteurId: '', formateurCodeId: '', permisId: '', montantTotal: '1500', avance: '', dateObtentionPermisB: '', numeroPermisB: '' });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const selectedPermis = permisList.find(p => String(p.id) === String(form.permisId));
  const isPermisLourd = selectedPermis && selectedPermis.code && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedPermis.code.toUpperCase());

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Inscrire un Nouvel Élève">
      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
            <input type="text" value={form.prenom} onChange={set('prenom')} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
            <input type="text" value={form.nom} onChange={set('nom')} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CIN (8 chiffres) *</label>
            <input type="text" value={form.cin} onChange={set('cin')} required maxLength={8}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone (8 chiffres)</label>
            <input type="tel" value={form.telephone} onChange={set('telephone')} maxLength={8}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input type="email" value={form.email} onChange={set('email')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
          <input type="text" value={form.adresse} onChange={set('adresse')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Login *</label>
            <input type="text" value={form.login} onChange={set('login')} required placeholder="ex: amira.benali"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe *</label>
            <input type="password" value={form.motDePasse} onChange={set('motDePasse')} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date de Naissance</label>
            <input type="date" value={form.dateNaissance} onChange={set('dateNaissance')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type de Permis *</label>
            <select value={form.permisId} onChange={set('permisId')} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent">
              <option value="">Sélectionner...</option>
              {permisList.map(p => <option key={p.id} value={p.id}>{p.code} - {p.libelle}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Moniteur (Conduite) *</label>
            <select value={form.moniteurId} onChange={set('moniteurId')} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent">
              <option value="">Sélectionner un moniteur...</option>
              {moniteurs.map(m => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Formateur Code</label>
            <select value={form.formateurCodeId} onChange={set('formateurCodeId')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent">
              <option value="">(Optionnel)</option>
              {formateurs.map(f => <option key={f.id} value={f.id}>{f.prenom} {f.nom}</option>)}
            </select>
          </div>
        </div>
        {isPermisLourd && (
          <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
            <h4 className="text-sm font-bold text-yellow-800 mb-2">Permis B préalable obligatoire</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-1">Date d'obtention *</label>
                <input type="date" value={form.dateObtentionPermisB} onChange={set('dateObtentionPermisB')} required
                  className="w-full px-3 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-600 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-1">Numéro du Permis B</label>
                <input type="text" value={form.numeroPermisB} onChange={set('numeroPermisB')}
                  className="w-full px-3 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-600 focus:border-transparent" />
              </div>
            </div>
            <p className="text-xs text-yellow-700 mt-2">Le candidat doit détenir le permis B depuis au moins 2 ans.</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Montant Total (TND)</label>
            <input type="number" value={form.montantTotal} onChange={set('montantTotal')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Avance (TND)</label>
            <input type="number" value={form.avance} onChange={set('avance')} placeholder="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
        </div>
        <div className="flex gap-3 pt-4">
          <button type="submit" disabled={loading}
            className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50">
            {loading ? 'Inscription...' : 'Inscrire Élève'}
          </button>
          <button type="button" onClick={onClose}
            className="px-6 bg-gray-200 text-gray-700 py-2.5 rounded-lg hover:bg-gray-300 transition font-medium">
            Annuler
          </button>
        </div>
      </form>
    </Modal>
  );
}
