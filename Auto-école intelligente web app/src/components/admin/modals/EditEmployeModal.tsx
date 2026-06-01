import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Modal } from '../../shared/Modal';
import { employeService, EmployeDTO } from '../../../services/employeService';
import { permisService, PermisDTO } from '../../../services/permisService';
import { vehiculeService, VehiculeDTO } from '../../../services/vehiculeService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  employe: EmployeDTO | null;
  moniteurs?: EmployeDTO[];
}

export function EditEmployeModal({ isOpen, onClose, onSuccess, employe, moniteurs = [] }: Props) {
  const [permisList, setPermisList] = useState<PermisDTO[]>([]);
  const [vehicules, setVehicules] = useState<VehiculeDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    cin: '', prenom: '', nom: '', telephone: '', email: '',
    dateNaissance: '', adresse: '', dateEmbauche: '',
    vehiculeId: '',
    login: '',
    nouveauMotDePasse: '',
    specialitePermisIds: [] as number[],
  });

  useEffect(() => {
    if (isOpen && employe) {
      setForm({
        cin: employe.cin || '',
        prenom: employe.prenom || '',
        nom: employe.nom || '',
        telephone: employe.telephone || '',
        email: employe.email || '',
        dateNaissance: employe.dateNaissance || '',
        adresse: employe.adresse || '',
        dateEmbauche: employe.dateEmbauche || '',
        vehiculeId: employe.vehiculeId?.toString() || '',
        login: '',
        nouveauMotDePasse: '',
        specialitePermisIds: employe.specialitePermisIds || [],
      });
      setError('');
      if (employe.role === 'MONITEUR') {
        permisService.getAll().then(list => {
          setPermisList(list);
          if ((!employe.specialitePermisIds || employe.specialitePermisIds.length === 0) && employe.specialites && employe.specialites.length > 0) {
            const mappedIds = employe.specialites.map(s => {
              const found = list.find(p => p.libelle === s || p.code === s);
              return found ? found.id : null;
            }).filter(id => id !== null) as number[];
            setForm(prev => ({ ...prev, specialitePermisIds: mappedIds }));
          }
        }).catch(console.error);
        vehiculeService.getAll().then(setVehicules).catch(console.error);
      }
    }
  }, [isOpen, employe]);

  if (!employe) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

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
      const oldVehiculeId = employe.vehiculeId;
      const newVehiculeId = form.vehiculeId ? Number(form.vehiculeId) : undefined;

      await employeService.update(employe.id, {
        ...form,
        role: employe.role,
        login: form.login || 'unchanged',
        motDePasse: form.nouveauMotDePasse || 'unchanged',
        vehiculeId: employe.role === 'MONITEUR' ? newVehiculeId : undefined,
      });

      // Handle vehicle status changes (non-blocking)
      if (employe.role === 'MONITEUR' && oldVehiculeId !== newVehiculeId) {
        (async () => {
          try {
            if (oldVehiculeId) {
              await vehiculeService.updateStatut(oldVehiculeId, 'DISPONIBLE', 'Désaffecté du moniteur ' + form.prenom + ' ' + form.nom);
            }
            if (newVehiculeId) {
              await vehiculeService.updateStatut(newVehiculeId, 'EN_UTILISATION', 'Affecté au moniteur ' + form.prenom + ' ' + form.nom);
            }
          } catch (vErr) {
            console.error("Failed to update vehicle status:", vErr);
          }
        })();
      }

      toast.success('Employé modifié avec succès');
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || err.response?.data?.details || 'Erreur lors de la modification';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const roleLabel = employe.role === 'MONITEUR' ? 'Moniteur' :
    employe.role === 'FORMATEUR_CODE' ? 'Formateur Code' : 'Secrétaire';

  const setSelect = (field: string) => (e: React.ChangeEvent<HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const toggleSpecialite = (id: number) => {
    setForm(prev => {
      const current = prev.specialitePermisIds || [];
      const next = current.includes(id)
        ? current.filter(s => s !== id)
        : [...current, id];
      return { ...prev, specialitePermisIds: next };
    });
  };

  // Filter vehicles: must be DISPONIBLE OR be the current vehicle of this monitor
  // AND must not be assigned to any OTHER monitor
  const assignedVehiculeIds = Array.isArray(moniteurs)
    ? moniteurs.filter(m => m.id !== employe.id).map(m => m.vehiculeId).filter(id => id !== undefined && id !== null)
    : [];

  const availableVehicules = vehicules.filter(v => 
    (v.statut === 'DISPONIBLE' || v.id === employe.vehiculeId) && 
    !assignedVehiculeIds.includes(v.id)
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Modifier ${roleLabel}`}>
      <div className="max-h-[80vh] overflow-y-auto px-1">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded shadow-sm">
            <p className="font-bold">Erreur</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
              <input type="email" value={form.email} onChange={set('email')}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Identifiant (Login)</label>
              <input type="text" value={form.login} onChange={set('login')}
                placeholder="Inchangé si vide"
                className="w-full px-4 py-2.5 bg-white border-2 border-blue-100 rounded-xl focus:ring-4 focus:ring-blue-600/10 focus:border-blue-600 transition-all outline-none font-bold text-blue-700" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Nouveau mot de passe</label>
            <input type="password" value={form.nouveauMotDePasse} onChange={set('nouveauMotDePasse')}
              placeholder="Inchangé si vide"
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

          {employe.role === 'MONITEUR' && (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Véhicule Affecté</label>
              <select value={form.vehiculeId} onChange={setSelect('vehiculeId')}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all outline-none font-medium">
                <option value="">Aucun véhicule affecté</option>
                {availableVehicules.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.marque} {v.modele} ({v.immatriculation}) {v.id === employe.vehiculeId ? '(Actuel)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {employe.role === 'MONITEUR' && permisList.length > 0 && (
            <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
              <label className="block text-sm font-bold text-blue-800 mb-3 uppercase tracking-wider">
                Spécialités (Permis enseignés)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {permisList.map(p => (
                  <label key={p.id} 
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                      form.specialitePermisIds.includes(p.id) 
                      ? 'bg-white border-blue-500 shadow-sm ring-2 ring-blue-500/10' 
                      : 'bg-gray-50 border-transparent hover:border-gray-200'
                    }`}>
                    <input type="checkbox" className="hidden"
                      checked={form.specialitePermisIds.includes(p.id)}
                      onChange={() => toggleSpecialite(p.id)} />
                    <div className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${
                      form.specialitePermisIds.includes(p.id) ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-300'
                    }`}>
                      {form.specialitePermisIds.includes(p.id) && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span className={`text-sm font-bold ${form.specialitePermisIds.includes(p.id) ? 'text-blue-700' : 'text-gray-600'}`}>
                      {p.code}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-6 sticky bottom-0 bg-white pb-2">
            <button type="submit" disabled={loading}
              className="flex-1 bg-blue-600 text-white py-3.5 rounded-xl hover:bg-blue-700 transition font-bold shadow-lg shadow-blue-100 disabled:opacity-50 active:scale-[0.98]">
              {loading ? 'Enregistrement...' : 'Enregistrer les Modifications'}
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
