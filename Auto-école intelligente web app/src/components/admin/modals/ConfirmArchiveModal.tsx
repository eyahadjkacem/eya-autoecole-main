import { useState } from 'react';
import { Modal } from '../../shared/Modal';
import { eleveService, EleveDTO } from '../../../services/eleveService';
import { AlertTriangle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  eleve: EleveDTO | null;
}

export function ConfirmArchiveModal({ isOpen, onClose, onSuccess, eleve }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!eleve) return null;

  const handleArchive = async () => {
    setError('');
    setLoading(true);
    try {
      await eleveService.archiver(eleve.id);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de l\'archivage');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Archiver Élève">
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg">
          <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-900">Êtes-vous sûr de vouloir archiver cet élève ?</p>
            <p className="text-sm text-red-700 mt-1">
              L'élève <strong>{eleve.prenom} {eleve.nom}</strong> (CIN: {eleve.cin || '-'}) sera archivé.
              Son compte sera désactivé et son dossier passera en lecture seule.
            </p>
            <div className="mt-3 p-3 bg-red-100/50 rounded border border-red-200 text-xs text-red-800">
              <strong>⚠️ Impact :</strong> Toutes ses séances de conduite futures seront 
              <strong> annulées</strong> et il sera <strong> désinscrit</strong> de ses séances de code prévues.
            </div>
          </div>
        </div>

        {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

        <div className="flex gap-3">
          <button onClick={handleArchive} disabled={loading}
            className="flex-1 bg-red-600 text-white py-2.5 rounded-lg hover:bg-red-700 transition font-medium disabled:opacity-50">
            {loading ? 'Archivage...' : 'Confirmer l\'archivage'}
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
