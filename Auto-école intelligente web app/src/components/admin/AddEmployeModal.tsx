import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Modal } from '../shared/Modal';
import { employeService, EmployeDTO } from '../../services/employeService';
import { permisService, PermisDTO } from '../../services/permisService';
import { vehiculeService, VehiculeDTO } from '../../services/vehiculeService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  moniteurs?: EmployeDTO[];
}

export function AddEmployeModal({ isOpen, onClose, onSuccess, moniteurs = [] }: Props) {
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
      permisService.getAll().then(setPermisList).catch(console.error);
      vehiculeService.getAll().then(setVehicules).catch(console.error);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validations
    if (form.cin && !/^\d{8}$/.test(form.cin)) {
      setError('Le CIN doit comporter exactement 8 chiffres.');
      return;
    }
    if (form.telephone && !/^\d{8}$/.test(form.telephone)) {
      setError('Le numéro de téléphone doit comporter exactement 8 chiffres.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        specialitePermisIds: form.role === 'MONITEUR' ? form.specialitePermisIds : undefined,
        nbElevesParSeanceCode: form.role === 'FORMATEUR_CODE' ? Number(form.nbElevesParSeanceCode) : undefined,
        vehiculeId: form.role === 'MONITEUR' && form.vehiculeId ? Number(form.vehiculeId) : undefined,
      };

      await employeService.create(payload);

      // Post-creation vehicle status update (optional, don't block UI if it fails)
      if (form.role === 'MONITEUR' && form.vehiculeId) {
        vehiculeService.updateStatut(
          Number(form.vehiculeId), 
          'EN_UTILISATION', 
          `Affecté au moniteur ${form.prenom} ${form.nom}`
        ).catch(err => console.error("Failed to update vehicle status:", err));
      }

      toast.success('Employé ajouté avec succès');
      onSuccess();
      onClose();
      // Reset form
      setForm({ prenom: '', nom: '', cin: '', telephone: '', email: '', dateNaissance: '', adresse: '', role: 'MONITEUR', login: '', motDePasse: '', dateEmbauche: '', specialitePermisIds: [], nbElevesParSeanceCode: '15', vehiculeId: '' });
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || err.response?.data?.details || 'Erreur lors de la création';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  // Filter vehicles: must be DISPONIBLE AND not already assigned to any monitor
  const assignedVehiculeIds = Array.isArray(moniteurs) 
    ? moniteurs.map(m => m.vehiculeId).filter(id => id !== undefined && id !== null)
    : [];
    
  const availableVehicules = vehicules.filter(v => 
    v.statut === 'DISPONIBLE' && !assignedVehiculeIds.includes(v.id)
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ajouter un Employé">
      <div className="max-h-[80vh] overflow-y-auto px-1">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded shadow-sm animate-in fade-in slide-in-from-top-1">
            <p className="font-bold">Erreur</p>
            <p className="text-sm">{error}</p>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Rôle *</label>
            <select value={form.role} onChange={set('role')}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none">
              <option value="MONITEUR">Moniteur</option>
              <option value="FORMATEUR_CODE">Formateur Code</option>
              <option value="SECRETAIRE">Secrétaire</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Prénom *</label>
              <input type="text" value={form.prenom} onChange={set('prenom')} required
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Nom *</label>
              <input type="text" value={form.nom} onChange={set('nom')} required
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">CIN (8 chiffres) *</label>
              <input type="text" value={form.cin} onChange={set('cin')} required maxLength={8}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Téléphone (8 chiffres)</label>
              <input type="tel" value={form.telephone} onChange={set('telephone')} maxLength={8}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
            <input type="email" value={form.email} onChange={set('email')}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none" />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Adresse</label>
            <input type="text" value={form.adresse} onChange={set('adresse')}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Date de Naissance</label>
              <input type="date" value={form.dateNaissance} onChange={set('dateNaissance')}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Date d'embauche</label>
              <input type="date" value={form.dateEmbauche} onChange={set('dateEmbauche')}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Login *</label>
              <input type="text" value={form.login} onChange={set('login')} required
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Mot de passe *</label>
              <input type="password" value={form.motDePasse} onChange={set('motDePasse')} required
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none" />
            </div>
          </div>

          {form.role === 'MONITEUR' && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <label className="block text-sm font-bold text-gray-700 mb-3">Spécialités Permis</label>
              <div className="flex flex-wrap gap-2">
                {permisList.map(p => (
                  <label key={p.id} className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg border transition-all ${
                    form.specialitePermisIds.includes(p.id) 
                      ? 'bg-blue-600 border-blue-600 text-white shadow-md' 
                      : 'bg-white border-gray-200 text-gray-600 hover:border-blue-300'
                  }`}>
                    <input type="checkbox" checked={form.specialitePermisIds.includes(p.id)}
                      onChange={(e) => {
                        setForm(prev => ({
                          ...prev,
                          specialitePermisIds: e.target.checked
                            ? [...prev.specialitePermisIds, p.id]
                            : prev.specialitePermisIds.filter(id => id !== p.id)
                        }));
                      }}
                      className="hidden" />
                    <span className="text-xs font-black uppercase tracking-wider">{p.code}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {form.role === 'MONITEUR' && (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Véhicule Affecté</label>
              <select value={form.vehiculeId} onChange={set('vehiculeId')}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none font-medium">
                <option value="">Aucun véhicule affecté</option>
                {availableVehicules.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.marque} {v.modele} ({v.immatriculation})
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[10px] text-gray-400 font-medium">Seuls les véhicules disponibles et non affectés sont listés.</p>
            </div>
          )}

          <div className="flex gap-3 pt-6 sticky bottom-0 bg-white pb-2">
            <button type="submit" disabled={loading}
              className="flex-1 bg-blue-600 text-white py-3.5 rounded-xl hover:bg-blue-700 transition font-bold shadow-lg shadow-blue-100 disabled:opacity-50 active:scale-[0.98]">
              {loading ? 'Création en cours...' : 'Créer Employé'}
            </button>
            <button type="button" onClick={onClose}
              className="px-8 bg-gray-100 text-gray-600 py-3.5 rounded-xl hover:bg-gray-200 transition font-bold active:scale-[0.98]">
              Annuler
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
