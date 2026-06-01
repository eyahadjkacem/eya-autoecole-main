import { useState, useEffect } from 'react';
import { Modal } from '../../shared/Modal';
import { employeService, EmployeDTO, DeactivationCheck } from '../../../services/employeService';
import { AlertTriangle, Loader2, User, Calendar } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  employe: EmployeDTO | null;
}

const roleLabel = (role: string) => {
  switch (role) {
    case 'MONITEUR': return 'moniteur';
    case 'FORMATEUR_CODE': return 'formateur';
    case 'SECRETAIRE': return 'secrétaire';
    default: return 'employé';
  }
};

export function ConfirmDeactivateModal({ isOpen, onClose, onSuccess, employe }: Props) {
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [check, setCheck] = useState<DeactivationCheck | null>(null);
  const [replacementMap, setReplacementMap] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen && employe) {
      setError('');
      setReplacementMap({});
      setCheck(null);
      runCheck();
    }
  }, [isOpen, employe]);

  const runCheck = async () => {
    if (!employe) return;
    setChecking(true);
    try {
      const result = await employeService.checkDeactivation(employe.id, employe.role);
      setCheck(result);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la vérification');
    } finally {
      setChecking(false);
    }
  };

  if (!employe) return null;

  const handleDeactivate = async () => {
    setError('');
    setLoading(true);
    try {
      let reassignments: Record<number, number> | undefined;
      if (check?.needsReplacement && Object.keys(replacementMap).length > 0) {
        reassignments = {};
        for (const [key, val] of Object.entries(replacementMap)) {
          if (val) reassignments[Number(key)] = Number(val);
        }
      }
      await employeService.deactivate(employe.id, employe.role, reassignments);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la désactivation');
    } finally {
      setLoading(false);
    }
  };

  const setReplacement = (itemKey: string, value: string) => {
    setReplacementMap(prev => ({ ...prev, [itemKey]: value }));
  };

  const allAssigned = check?.assignmentItems.every(item => {
    const key = String(item.contratId ?? item.seanceCodeId);
    return !!replacementMap[key];
  }) ?? false;

  const canProceed = !check?.needsReplacement || (allAssigned && check.replacements.length > 0);
  const assignedCount = Object.values(replacementMap).filter(Boolean).length;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Désactiver Employé">
      <div className="space-y-4">
        {checking && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600 mr-3" />
            <span className="text-gray-600">Vérification des affectations...</span>
          </div>
        )}

        {!checking && check && (
          <>
            {!check.needsReplacement && (
              <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-red-900">
                    Désactiver le {roleLabel(employe.role)} {employe.prenom} {employe.nom} ?
                  </p>
                  <p className="text-sm text-red-700 mt-1">
                    Aucun contrat actif ni séance future. Le compte sera désactivé immédiatement.
                  </p>
                </div>
              </div>
            )}

            {check.needsReplacement && (
              <>
                <div className="flex flex-col gap-3 p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-amber-900">{check.nom} a des affectations actives</p>
                      <p className="text-sm text-amber-700 mt-1">
                        Choisissez un remplaçant pour chaque élève ci-dessous.
                      </p>
                    </div>
                  </div>
                  
                  {employe.role === 'MONITEUR' && (
                    <div className="mt-2 p-3 bg-red-100/50 rounded border border-red-200 text-xs text-red-800">
                      <strong>⚠️ Attention :</strong> La désactivation de ce moniteur annulera 
                      automatiquement toutes ses séances de conduite futures. Les élèves seront notifiés.
                    </div>
                  )}
                </div>

                {check.replacements.length === 0 ? (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                    Aucun remplaçant disponible. Créez d'abord un autre {roleLabel(employe.role)} actif.
                  </div>
                ) : (
                  <>
                    <div className="space-y-3 max-h-72 overflow-y-auto">
                      {check.assignmentItems.map((item) => {
                        const key = String(item.contratId ?? item.seanceCodeId);
                        const isContrat = !!item.contratId; // Both MONITEUR and FORMATEUR_CODE now return contrats

                        return (
                          <div key={key} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                            <div className="flex items-center gap-3 mb-3">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                employe.role === 'MONITEUR' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'
                              }`}>
                                <User className="w-5 h-5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                {isContrat ? (
                                  <>
                                    <p className="font-semibold text-gray-900 text-sm">{item.eleveNom}</p>
                                    <p className="text-xs text-gray-500">
                                      {item.numeroContrat} — {item.permis}
                                    </p>
                                  </>
                                ) : (
                                  <>
                                    <p className="font-semibold text-gray-900 text-sm">{item.sujet}</p>
                                    <p className="text-xs text-gray-500">{item.date} à {item.heure}</p>
                                  </>
                                )}
                              </div>
                            </div>

                            <select
                              value={replacementMap[key] || ''}
                              onChange={(e) => setReplacement(key, e.target.value)}
                              className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent ${
                                replacementMap[key] ? 'border-green-300 bg-green-50' : 'border-gray-300'
                              }`}
                            >
                              <option value="">— Choisir le {roleLabel(employe.role)} remplaçant —</option>
                              {check.replacements.map((r) => (
                                <option key={r.id} value={r.id}>{r.nom}</option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>

                    <div className="text-xs text-gray-500 text-center">
                      {assignedCount} / {check.assignmentItems.length} affectés
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}

        {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

        {!checking && check && (
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleDeactivate}
              disabled={loading || !canProceed}
              className="flex-1 bg-red-600 text-white py-2.5 rounded-lg hover:bg-red-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Désactivation...' : check.needsReplacement ? 'Réaffecter et désactiver' : 'Confirmer'}
            </button>
            <button onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-700 py-2.5 rounded-lg hover:bg-gray-300 transition font-medium">
              Annuler
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
