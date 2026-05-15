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
    dateObtentionPermisB: '', numeroPermisB: '',
    // Historique
    dejaInscrit: false,
    soldeInitial: '0',
    dateInscriptionReelle: '',
    dateDebutContrat: '',
    statutInitial: 'EN_FORMATION',
    examenCodeReussi: false,
    examenConduiteReussi: false
  });

  useEffect(() => {
    if (isOpen) {
      employeService.getMoniteurs().then(r => setMoniteurs(r.content));
      employeService.getFormateurs().then(r => setFormateurs(r.content));
      permisService.getAll().then(setPermisList);
      // Reset form on open
      setForm(prev => ({
        ...prev,
        dejaInscrit: false,
        soldeInitial: '0',
        examenCodeReussi: false,
        examenConduiteReussi: false
      }));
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
        avance: form.avance ? Number(form.avance) : undefined,
        dateObtentionPermisB: isPermisLourd && form.dateObtentionPermisB ? form.dateObtentionPermisB : undefined,
        numeroPermisB: isPermisLourd && form.numeroPermisB ? form.numeroPermisB : undefined,
        // Champs historiques
        dejaInscrit: form.dejaInscrit,
        soldeInitial: Number(form.soldeInitial),
        dateInscriptionReelle: form.dateInscriptionReelle || undefined,
        dateDebutContrat: form.dateDebutContrat || undefined,
        statutInitial: form.statutInitial,
        examenCodeReussi: form.examenCodeReussi,
        examenConduiteReussi: form.examenConduiteReussi
      });
      onSuccess();
      onClose();
      setForm({
        prenom: '', nom: '', cin: '', telephone: '', email: '', dateNaissance: '', adresse: '', login: '', motDePasse: '', moniteurId: '', formateurCodeId: '', permisId: '', montantTotal: '1500', avance: '', dateObtentionPermisB: '', numeroPermisB: '',
        dejaInscrit: false, soldeInitial: '0', dateInscriptionReelle: '', dateDebutContrat: '', statutInitial: 'EN_FORMATION', examenCodeReussi: false, examenConduiteReussi: false
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const toggle = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.checked }));

  const selectedPermis = permisList.find(p => String(p.id) === String(form.permisId));
  const isPermisLourd = selectedPermis && selectedPermis.code && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedPermis.code.toUpperCase());

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Inscrire un Élève" size="lg">
      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
      
      <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
        <button 
          onClick={() => setForm(prev => ({ ...prev, dejaInscrit: false }))}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${!form.dejaInscrit ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Nouvel Élève
        </button>
        <button 
          onClick={() => setForm(prev => ({ ...prev, dejaInscrit: true }))}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${form.dejaInscrit ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Déjà Inscrit (Historique)
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Identité */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
            <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
            Informations Personnelles
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Prénom *</label>
              <input type="text" value={form.prenom} onChange={set('prenom')} required
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Nom *</label>
              <input type="text" value={form.nom} onChange={set('nom')} required
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">CIN (8 chiffres) *</label>
              <input type="text" value={form.cin} onChange={set('cin')} required maxLength={8}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Téléphone</label>
              <input type="tel" value={form.telephone} onChange={set('telephone')} maxLength={8}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Email</label>
              <input type="email" value={form.email} onChange={set('email')}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Date de Naissance</label>
              <input type="date" value={form.dateNaissance} onChange={set('dateNaissance')}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Adresse</label>
              <input type="text" value={form.adresse} onChange={set('adresse')}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition" />
            </div>
          </div>
        </div>

        {/* Section 2: Compte */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
            <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
            Accès Espace Élève
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Login *</label>
              <input type="text" value={form.login} onChange={set('login')} required placeholder="ex: amira.benali"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Mot de passe *</label>
              <input type="password" value={form.motDePasse} onChange={set('motDePasse')} required
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition" />
            </div>
          </div>
        </div>

        {/* Section 3: Contrat & Formation */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
            <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
            Formation & Tarification
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Type de Permis *</label>
              <select value={form.permisId} onChange={set('permisId')} required
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition">
                <option value="">Sélectionner...</option>
                {permisList.map(p => <option key={p.id} value={p.id}>{p.code} - {p.libelle}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Moniteur (Conduite) *</label>
              <select value={form.moniteurId} onChange={set('moniteurId')} required
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition">
                <option value="">Sélectionner...</option>
                {moniteurs.map(m => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Formateur Code</label>
              <select value={form.formateurCodeId} onChange={set('formateurCodeId')}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition">
                <option value="">(Optionnel)</option>
                {formateurs.map(f => <option key={f.id} value={f.id}>{f.prenom} {f.nom}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Montant Contrat (TND)</label>
              <input type="number" value={form.montantTotal} onChange={set('montantTotal')}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
            </div>
            {!form.dejaInscrit && (
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Avance à l'inscription (TND)</label>
                <input type="number" value={form.avance} onChange={set('avance')} placeholder="0"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
              </div>
            )}
          </div>

          {isPermisLourd && (
            <div className="mt-4 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
              <h4 className="text-xs font-bold text-yellow-800 mb-2 uppercase">Prérequis Permis B</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-yellow-700 mb-1">Date d'obtention *</label>
                  <input type="date" value={form.dateObtentionPermisB} onChange={set('dateObtentionPermisB')} required
                    className="w-full px-3 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-600 focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-yellow-700 mb-1">Numéro du Permis</label>
                  <input type="text" value={form.numeroPermisB} onChange={set('numeroPermisB')}
                    className="w-full px-3 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-600 focus:border-transparent" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Section 4: Historique (Conditionnel) */}
        {form.dejaInscrit && (
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 shadow-sm animate-in fade-in slide-in-from-top-4">
            <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wider mb-4 flex items-center">
              <span className="w-2 h-2 bg-blue-600 rounded-full mr-2"></span>
              Historique de Formation (Avant Logiciel)
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-blue-700 uppercase mb-1">Date d'inscription réelle</label>
                <input type="date" value={form.dateInscriptionReelle} onChange={set('dateInscriptionReelle')}
                  className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-blue-700 uppercase mb-1">Date début contrat</label>
                <input type="date" value={form.dateDebutContrat} onChange={set('dateDebutContrat')}
                  className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-blue-700 uppercase mb-1">Solde Initial (TND)</label>
                <input type="number" value={form.soldeInitial} onChange={set('soldeInitial')}
                  className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" 
                  placeholder="Ex: -150 pour une dette" />
                <p className="text-[10px] text-blue-600 mt-1">Négatif = Dette | Positif = Crédit</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-blue-700 uppercase mb-1">Statut Actuel</label>
                <select value={form.statutInitial} onChange={set('statutInitial')}
                  className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent">
                  <option value="EN_FORMATION">En formation</option>
                  <option value="CODE_REUSSI">Code Réussi</option>
                  <option value="PARK_REUSSI">Park Réussi</option>
                  <option value="PERMIS_OBTENU">Permis Obtenu</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="examCode" checked={form.examenCodeReussi} onChange={toggle('examenCodeReussi')}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                <label htmlFor="examCode" className="text-sm font-medium text-blue-800">Examen Code réussi ?</label>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="examCond" checked={form.examenConduiteReussi} onChange={toggle('examenConduiteReussi')}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                <label htmlFor="examCond" className="text-sm font-medium text-blue-800">Examen Conduite réussi ?</label>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading}
            className="flex-1 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition-all font-bold shadow-lg shadow-blue-200 disabled:opacity-50">
            {loading ? 'Traitement en cours...' : (form.dejaInscrit ? 'Enregistrer l\'Historique' : 'Inscrire Nouvel Élève')}
          </button>
          <button type="button" onClick={onClose}
            className="px-8 bg-gray-100 text-gray-600 py-3 rounded-xl hover:bg-gray-200 transition font-bold">
            Annuler
          </button>
        </div>
      </form>
    </Modal>
  );
}
