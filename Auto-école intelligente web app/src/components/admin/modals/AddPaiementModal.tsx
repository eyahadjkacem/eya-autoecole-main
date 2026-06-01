import { useState, useMemo } from 'react';
import { Modal } from '../../shared/Modal';
import { EleveDTO } from '../../../services/eleveService';
import { ContratDTO } from '../../../services/contratService';
import { paiementService } from '../../../services/paiementService';
import { Users, FileStack, CreditCard, AlignLeft, DollarSign } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  eleves: EleveDTO[];
  contrats: ContratDTO[];
}

export function AddPaiementModal({ isOpen, onClose, onSuccess, eleves, contrats }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    eleveId: '', 
    contratId: '', 
    montant: '', 
    modePaiement: 'ESPECES', 
    statut: 'VALIDE',
    remarques: '',
  });

  // Filtrer les contrats pour l'élève sélectionné
  const filteredContrats = useMemo(() => {
    if (!form.eleveId) return [];
    return contrats.filter(c => c.eleveId === Number(form.eleveId));
  }, [form.eleveId, contrats]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.contratId) {
      setError('Veuillez sélectionner un contrat');
      return;
    }
    
    setError('');
    setLoading(true);
    try {
      await paiementService.create({
        eleveId: Number(form.eleveId),
        contratId: Number(form.contratId),
        montant: Number(form.montant),
        modePaiement: form.modePaiement,
        statut: form.modePaiement === 'CHEQUE' ? form.statut : 'VALIDE',
        remarques: form.remarques || undefined,
      });
      onSuccess();
      onClose();
      setForm({ eleveId: '', contratId: '', montant: '', modePaiement: 'ESPECES', statut: 'VALIDE', remarques: '' });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de l\'enregistrement');
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    if (field === 'eleveId') {
      setForm(prev => ({ ...prev, eleveId: e.target.value, contratId: '' }));
    }
  };

  const inp = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-gray-700";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Enregistrer un Paiement">
      <div className="p-1">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-lg text-sm flex items-center gap-3">
            <span className="font-bold">⚠️</span> {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Sélection Élève */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Élève *</label>
            <div className="relative">
              <Users className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <select 
                value={form.eleveId} 
                onChange={set('eleveId')} 
                required
                className={`${inp} pl-12`}
              >
                <option value="">Sélectionner un élève...</option>
                {eleves.map(e => (
                  <option key={e.id} value={e.id}>{e.prenom} {e.nom} (CIN: {e.cin})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Sélection Contrat */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Contrat *</label>
            <div className="relative">
              <FileStack className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <select 
                value={form.contratId} 
                onChange={set('contratId')} 
                required
                disabled={!form.eleveId}
                className={`${inp} pl-12 disabled:opacity-50 disabled:bg-gray-100 cursor-pointer disabled:cursor-not-allowed`}
              >
                <option value="">
                  {!form.eleveId ? "Veuillez d'abord choisir un élève" : "Sélectionner un contrat..."}
                </option>
                {filteredContrats.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.numeroContrat} - {c.permisLibelle} ({c.montantTotal} TND)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Montant */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Montant (TND) *</label>
              <div className="relative">
                <DollarSign className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                <input 
                  type="number" 
                  step="0.001" 
                  value={form.montant} 
                  onChange={set('montant')} 
                  required 
                  placeholder="0.000"
                  className={`${inp} pl-12`} 
                />
              </div>
            </div>

            {/* Mode de Paiement */}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Mode *</label>
              <div className="relative">
                <CreditCard className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                <select 
                  value={form.modePaiement} 
                  onChange={set('modePaiement')}
                  className={`${inp} pl-12`}
                >
                  <option value="ESPECES">Espèces</option>
                  <option value="CARTE">Carte</option>
                  <option value="VIREMENT">Virement</option>
                  <option value="CHEQUE">Chèque</option>
                </select>
              </div>
            </div>

            {/* Statut (Uniquement si CHEQUE) */}
            {form.modePaiement === 'CHEQUE' && (
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Statut du Chèque *</label>
                <div className="relative">
                  <FileStack className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                  <select 
                    value={form.statut} 
                    onChange={set('statut')}
                    className={`${inp} pl-12`}
                  >
                    <option value="VALIDE">Encaissé (Validé)</option>
                    <option value="EN_ATTENTE">En attente (Non Encaissé)</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Remarques */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Remarques</label>
            <div className="relative">
              <AlignLeft className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <textarea 
                value={form.remarques} 
                onChange={set('remarques')} 
                rows={2}
                placeholder="Notes additionnelles..."
                className={`${inp} pl-12 pt-3.5`} 
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 px-6 py-3.5 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-all font-bold uppercase tracking-widest text-xs"
            >
              Annuler
            </button>
            <button 
              type="submit" 
              disabled={loading || !form.contratId}
              className="flex-[2] bg-blue-600 text-white py-3.5 rounded-xl hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-200 transition-all font-bold uppercase tracking-widest text-xs disabled:opacity-50 disabled:shadow-none"
            >
              {loading ? 'Enregistrement...' : 'Enregistrer le Paiement'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
