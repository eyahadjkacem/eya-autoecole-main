import { useState, useEffect } from 'react';
import { Modal } from '../../shared/Modal';
import { vehiculeService, VehiculeDTO } from '../../../services/vehiculeService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  vehicule: VehiculeDTO | null;
}

export function EditVehiculeModal({ isOpen, onClose, onSuccess, vehicule }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    immatriculation: '', marque: '', modele: '',
    dateAchat: '', kilometrage: '', prochaineVignette: '', prochaineVisite: '',
  });

  useEffect(() => {
    if (vehicule && isOpen) {
      setForm({
        immatriculation: vehicule.immatriculation || '',
        marque: vehicule.marque || '',
        modele: vehicule.modele || '',
        dateAchat: vehicule.dateAchat || '',
        kilometrage: vehicule.kilometrage?.toString() || '',
        prochaineVignette: vehicule.prochaineVignette || '',
        prochaineVisite: vehicule.prochaineVisite || '',
      });
      setError('');
    }
  }, [vehicule, isOpen]);

  if (!vehicule) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation matricule: 123 TUN 456
    const immatriculationRegex = /^\d{1,3} TUN \d{1,4}$/;
    if (!immatriculationRegex.test(form.immatriculation)) {
      setError('Format d\'immatriculation invalide. Format attendu: 123 TUN 456');
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (form.dateAchat) {
      const dateAchat = new Date(form.dateAchat);
      if (dateAchat > today) {
        setError('La date d\'achat ne peut pas être dans le futur.');
        return;
      }

      if (form.prochaineVignette) {
        const dateVig = new Date(form.prochaineVignette);
        if (dateVig <= dateAchat) {
          setError('La prochaine vignette doit être après la date d\'achat.');
          return;
        }
      }

      if (form.prochaineVisite) {
        const dateVis = new Date(form.prochaineVisite);
        if (dateVis <= dateAchat) {
          setError('La prochaine visite doit être après la date d\'achat.');
          return;
        }
      }
    }

    setLoading(true);
    try {
      await vehiculeService.update(vehicule.id, {
        immatriculation: form.immatriculation,
        marque: form.marque,
        modele: form.modele || undefined,
        dateAchat: form.dateAchat || undefined,
        kilometrage: form.kilometrage ? Number(form.kilometrage) : undefined,
        prochaineVignette: form.prochaineVignette || undefined,
        prochaineVisite: form.prochaineVisite || undefined,
      });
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

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Modifier Véhicule">
      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Immatriculation *</label>
            <input type="text" value={form.immatriculation} onChange={set('immatriculation')} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Marque *</label>
            <input type="text" value={form.marque} onChange={set('marque')} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Modèle</label>
            <input type="text" value={form.modele} onChange={set('modele')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kilométrage</label>
            <input type="number" value={form.kilometrage} onChange={set('kilometrage')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date d'achat</label>
          <input type="date" value={form.dateAchat} onChange={set('dateAchat')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prochaine vignette</label>
            <input type="date" value={form.prochaineVignette} onChange={set('prochaineVignette')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prochaine visite</label>
            <input type="date" value={form.prochaineVisite} onChange={set('prochaineVisite')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent" />
          </div>
        </div>
        <div className="flex gap-3 pt-4">
          <button type="submit" disabled={loading}
            className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50">
            {loading ? 'Enregistrement...' : 'Enregistrer'}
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
