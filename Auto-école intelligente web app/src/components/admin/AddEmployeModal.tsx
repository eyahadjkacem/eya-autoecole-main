import { useState, useEffect } from 'react';
import { Modal } from '../shared/Modal';
import { employeService } from '../../services/employeService';
import { permisService, PermisDTO } from '../../services/permisService';
import { vehiculeService, VehiculeDTO } from '../../services/vehiculeService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddEmployeModal({ isOpen, onClose, onSuccess }: Props) {
  const [permisList, setPermisList] = useState<PermisDTO[]>([]);
  const [vehicules, setVehicules] = useState<VehiculeDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    prenom: '', nom: '', cin: '', telephone: '', email: '',
    dateNaissance: '', adresse: '', role: 'MONITEUR',
    login: '', motDePasse: '', dateEmbauche: '',
    specialitePermisIds: [] as number[], nbElevesParSeanceCode: '15',
    vehiculeId: '',
  });

  useEffect(() => {
    if (isOpen) {
      permisService.getAll().then(setPermisList);
      vehiculeService.getAll().then(setVehicules);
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

    setLoading(true);
    try {
      await employeService.create({
        ...form,
        specialitePermisIds: form.role === 'MONITEUR' ? form.specialitePermisIds : undefined,
        nbElevesParSeanceCode: form.role === 'FORMATEUR_CODE' ? Number(form.nbElevesParSeanceCode) : undefined,
        vehiculeId: form.role === 'MONITEUR' && form.vehiculeId ? Number(form.vehiculeId) : undefined,
      });
      onSuccess();
      onClose();
      setForm({ prenom: '', nom: '', cin: '', telephone: '', email: '', dateNaissance: '', adresse: '', role: 'MONITEUR', login: '', motDePasse: '', dateEmbauche: '', specialitePermisIds: [], nbElevesParSeanceCode: '15', vehiculeId: '' });
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.details ? JSON.stringify(err.response.data.details) : 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ajouter un Employé">
      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Rôle *</label>
          <select value={form.role} onChange={set('role')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent">
            <option value="MONITEUR">Moniteur</option>
            <option value="FORMATEUR_CODE">Formateur Code</option>
            <option value="SECRETAIRE">Secrétaire</option>
          </select>
        </div>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">CIN *</label>
            <input type="text" value={form.cin} onChange={set('cin')} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
            <input type="tel" value={form.telephone} onChange={set('telephone')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input type="email" value={form.email} onChange={set('email')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Login *</label>
            <input type="text" value={form.login} onChange={set('login')} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe *</label>
            <input type="password" value={form.motDePasse} onChange={set('motDePasse')} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date d'embauche</label>
          <input type="date" value={form.dateEmbauche} onChange={set('dateEmbauche')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
        </div>
        {form.role === 'MONITEUR' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Spécialités Permis</label>
            <div className="flex gap-3">
              {permisList.map(p => (
                <label key={p.id} className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.specialitePermisIds.includes(p.id)}
                    onChange={(e) => {
                      setForm(prev => ({
                        ...prev,
                        specialitePermisIds: e.target.checked
                          ? [...prev.specialitePermisIds, p.id]
                          : prev.specialitePermisIds.filter(id => id !== p.id)
                      }));
                    }}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-600" />
                  <span className="text-sm">{p.libelle}</span>
                </label>
              ))}
            </div>
          </div>
        )}
        {form.role === 'FORMATEUR_CODE' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max élèves par séance</label>
            <input type="number" value={form.nbElevesParSeanceCode} onChange={set('nbElevesParSeanceCode')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
        )}
        {form.role === 'MONITEUR' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Véhicule Affecté</label>
            <select value={form.vehiculeId} onChange={set('vehiculeId')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent">
              <option value="">Aucun véhicule</option>
              {vehicules.map(v => (
                <option key={v.id} value={v.id}>
                  {v.marque} {v.modele} ({v.immatriculation})
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="flex gap-3 pt-4">
          <button type="submit" disabled={loading}
            className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50">
            {loading ? 'Création...' : 'Créer Employé'}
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
