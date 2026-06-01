import { useState, useEffect } from 'react';
import { Modal } from '../../shared/Modal';
import { eleveService, EleveDTO } from '../../../services/eleveService';
import { contratService, ContratDTO } from '../../../services/contratService';
import { paiementService } from '../../../services/paiementService';
import { AlertTriangle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddRemboursementModal({ isOpen, onClose, onSuccess }: Props) {
  const [eleves, setEleves] = useState<EleveDTO[]>([]);
  const [contrats, setContrats] = useState<ContratDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ eleveId: '', contratId: '', montant: '', modePaiement: 'ESPECES', motif: '' });

  const selectedContrat = contrats.find(c => String(c.id) === form.contratId);

  useEffect(() => {
    if (isOpen) eleveService.getAll().then(r => setEleves(r.content));
  }, [isOpen]);

  useEffect(() => {
    if (form.eleveId) {
      contratService.getByEleve(Number(form.eleveId)).then(setContrats);
      setForm(p => ({ ...p, contratId: '' }));
    } else {
      setContrats([]);
    }
  }, [form.eleveId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await paiementService.rembourser({
        eleveId: Number(form.eleveId),
        contratId: Number(form.contratId),
        montant: Number(form.montant),
        modePaiement: form.modePaiement,
        motif: form.motif,
      });
      onSuccess();
      onClose();
      setForm({ eleveId: '', contratId: '', montant: '', modePaiement: 'ESPECES', motif: '' });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors du remboursement');
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const inp = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Remboursement Élève">
      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Élève *</label>
          <select required value={form.eleveId} onChange={set('eleveId')} className={inp}>
            <option value="">Sélectionner un élève...</option>
            {eleves.map(el => <option key={el.id} value={el.id}>{el.prenom} {el.nom} (CIN: {el.cin})</option>)}
          </select>
        </div>

        {contrats.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contrat *</label>
            <select required value={form.contratId} onChange={set('contratId')} className={inp}>
              <option value="">Sélectionner un contrat...</option>
              {contrats.map(c => (
                <option key={c.id} value={c.id}>
                  {c.numeroContrat} — {c.permisLibelle} (Solde: {c.solde > 0 ? '+' : ''}{c.solde} TND)
                </option>
              ))}
            </select>
          </div>
        )}

        {selectedContrat && (
          <div className="bg-gray-50 rounded-lg p-4 text-sm space-y-1">
            <div className="flex justify-between"><span className="text-gray-500">Total consommé</span><span className="font-medium">{selectedContrat.montantTotal} TND</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Total payé</span><span className="font-medium text-green-600">{selectedContrat.totalPaye} TND</span></div>
            {selectedContrat.totalRembourse > 0 && (
              <div className="flex justify-between"><span className="text-gray-500">Déjà remboursé</span><span className="font-medium text-red-600">-{selectedContrat.totalRembourse} TND</span></div>
            )}
            <div className="flex justify-between border-t pt-1 mt-1">
              <span className="font-medium text-gray-700">Solde disponible</span>
              <span className={`font-bold ${selectedContrat.solde > 0 ? 'text-green-600' : selectedContrat.solde < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                {selectedContrat.solde > 0 ? '+' : ''}{selectedContrat.solde} TND
              </span>
            </div>
            {selectedContrat.solde <= 0 && (
              <div className="flex items-center gap-2 mt-2 text-amber-700">
                <AlertTriangle className="w-4 h-4" />
                <span className="text-xs">L'élève n'a pas de surplus à rembourser sur ce contrat.</span>
              </div>
            )}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Montant à rembourser (TND) *</label>
          <input type="number" step="0.001" required value={form.montant} onChange={set('montant')}
            max={selectedContrat?.solde && selectedContrat.solde > 0 ? selectedContrat.solde : undefined}
            className={inp} placeholder="0.000" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mode de remboursement *</label>
          <select value={form.modePaiement} onChange={set('modePaiement')} className={inp}>
            <option value="ESPECES">Espèces</option>
            <option value="VIREMENT">Virement</option>
            <option value="CHEQUE">Chèque</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Motif du remboursement</label>
          <textarea rows={2} value={form.motif} onChange={set('motif')}
            className={inp} placeholder="Ex: Trop-perçu sur contrat, élève arrête la formation..." />
        </div>

        <div className="flex gap-3 pt-4">
          <button type="submit" disabled={loading || (selectedContrat ? selectedContrat.solde <= 0 : true)}
            className="flex-1 bg-red-600 text-white py-2.5 rounded-lg hover:bg-red-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? 'Remboursement...' : 'Confirmer le remboursement'}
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
