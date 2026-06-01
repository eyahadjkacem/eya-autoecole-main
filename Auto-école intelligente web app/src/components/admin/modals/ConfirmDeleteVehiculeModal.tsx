import { useState } from 'react';
import { Modal } from '../../shared/Modal';
import { vehiculeService, VehiculeDTO } from '../../../services/vehiculeService';
import { AlertTriangle, Car } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  vehicule: VehiculeDTO | null;
}

export function ConfirmDeleteVehiculeModal({ isOpen, onClose, onSuccess, vehicule }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!vehicule) return null;

  const handleDelete = async () => {
    setError('');
    setLoading(true);
    try {
      await vehiculeService.remove(vehicule.id);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la suppression');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Supprimer Véhicule">
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg">
          <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-900">Êtes-vous sûr de vouloir supprimer ce véhicule ?</p>
            <div className="flex items-center gap-2 mt-2">
              <Car className="w-5 h-5 text-red-600" />
              <span className="text-sm text-red-700 font-medium">
                {vehicule.marque} {vehicule.modele} — {vehicule.immatriculation}
              </span>
            </div>
            <p className="text-sm text-red-700 mt-2">
              Cette action est irréversible. Toutes les données liées à ce véhicule seront perdues.
            </p>
          </div>
        </div>

        {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

        <div className="flex gap-3">
          <button onClick={handleDelete} disabled={loading}
            className="flex-1 bg-red-600 text-white py-2.5 rounded-lg hover:bg-red-700 transition font-medium disabled:opacity-50">
            {loading ? 'Suppression...' : 'Confirmer la suppression'}
          </button>
          <button onClick={onClose}
            className="flex-1 bg-gray-200 text-gray-700 py-2.5 rounded-lg hover:bg-gray-300 transition font-medium">
            Annuler
          </button>
        </div>
      </div>
    </Modal>
  );
}
