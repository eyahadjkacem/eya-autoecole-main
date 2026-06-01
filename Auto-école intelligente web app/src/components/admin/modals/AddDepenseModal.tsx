import React, { useState, useEffect } from 'react';
import { X, DollarSign, Calendar, FileText, CreditCard, Users, FileStack } from 'lucide-react';
import { depenseService } from '../../../services/depenseService';
import { paiementService } from '../../../services/paiementService';
import { EleveDTO } from '../../../services/eleveService';
import { ContratDTO } from '../../../services/contratService';

interface AddDepenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  eleves: EleveDTO[];
  contrats: ContratDTO[];
}

export function AddDepenseModal({ isOpen, onClose, onSuccess, eleves, contrats }: AddDepenseModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    type: 'AUTRE' as 'VEHICULE' | 'PERSONNEL' | 'ECOLE' | 'REMBOURSEMENT' | 'AUTRE',
    montant: '',
    dateDepense: new Date().toISOString().split('T')[0],
    description: '',
    modePaiement: 'ESPECES' as 'ESPECES' | 'CARTE' | 'VIREMENT' | 'CHEQUE',
    eleveId: '',
    contratId: '',
  });

  // Filtered contracts for the selected student
  const [filteredContrats, setFilteredContrats] = useState<ContratDTO[]>([]);

  useEffect(() => {
    if (formData.eleveId) {
      const filtered = contrats.filter(c => c.eleveId === Number(formData.eleveId) && !c.termine);
      setFilteredContrats(filtered);
      // Auto-select first contract if only one available
      if (filtered.length === 1) {
        setFormData(prev => ({ ...prev, contratId: filtered[0].id.toString() }));
      } else {
        setFormData(prev => ({ ...prev, contratId: '' }));
      }
    } else {
      setFilteredContrats([]);
    }
  }, [formData.eleveId, contrats]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (formData.type === 'REMBOURSEMENT') {
        if (!formData.eleveId || !formData.contratId) {
          throw new Error('Veuillez sélectionner un élève et un contrat pour le remboursement');
        }
        await depenseService.rembourser({
          eleveId: Number(formData.eleveId),
          contratId: Number(formData.contratId),
          montant: parseFloat(formData.montant),
          modePaiement: formData.modePaiement,
          motif: formData.description,
        });
      } else {
        await depenseService.create({
          type: formData.type,
          montant: parseFloat(formData.montant),
          dateDepense: formData.dateDepense,
          description: formData.description,
          modePaiement: formData.modePaiement,
        });
      }
      onSuccess();
      onClose();
      setFormData({
        type: 'AUTRE',
        montant: '',
        dateDepense: new Date().toISOString().split('T')[0],
        description: '',
        modePaiement: 'ESPECES',
        eleveId: '',
        contratId: '',
      });
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Erreur lors de l\'enregistrement');
    } finally {
      setLoading(false);
    }
  };

  const inp = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all font-medium";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-in zoom-in duration-300">
        <div className="bg-gray-900 px-8 py-6 flex justify-between items-center">
          <div className="flex items-center gap-3 text-white">
            <div className="p-2 bg-white/10 rounded-lg">
              <DollarSign className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">
              {formData.type === 'REMBOURSEMENT' ? 'Effectuer un Remboursement' : 'Enregistrer une Dépense'}
            </h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Type de Flux</label>
              <select
                value={formData.type}
                onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                className={inp}
                required
              >
                <option value="VEHICULE">🚗 Véhicule (Entretien, Carburant)</option>
                <option value="PERSONNEL">👥 Personnel (Salaires)</option>
                <option value="ECOLE">🏫 École (Loyer, Factures)</option>
                <option value="REMBOURSEMENT">💸 Remboursement Élève</option>
                <option value="AUTRE">📦 Autre</option>
              </select>
            </div>

            {formData.type === 'REMBOURSEMENT' && (
              <>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Sélectionner l'Élève</label>
                  <div className="relative">
                    <Users className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                    <select
                      required
                      value={formData.eleveId}
                      onChange={e => setFormData(prev => ({ ...prev, eleveId: e.target.value }))}
                      className={`${inp} pl-12`}
                    >
                      <option value="">Choisir un élève...</option>
                      {eleves.map(el => (
                        <option key={el.id} value={el.id}>{el.prenom} {el.nom} ({el.cin})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Sélectionner le Contrat</label>
                  <div className="relative">
                    <FileStack className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                    <select
                      required
                      disabled={!formData.eleveId}
                      value={formData.contratId}
                      onChange={e => setFormData({ ...formData, contratId: e.target.value })}
                      className={`${inp} pl-12 disabled:opacity-50`}
                    >
                      <option value="">
                        {!formData.eleveId ? "Sélectionnez d'abord un élève" : "Choisir un contrat..."}
                      </option>
                      {filteredContrats.map(c => (
                        <option key={c.id} value={c.id}>Contrat {c.numeroContrat} - {c.permisLibelle}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <div className="col-span-2 md:col-span-1">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Montant (TND)</label>
              <input
                type="number"
                step="0.001"
                required
                value={formData.montant}
                onChange={e => setFormData({ ...formData, montant: e.target.value })}
                className={inp}
                placeholder="0.000"
              />
            </div>

            <div className="col-span-2 md:col-span-1">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Date</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  required
                  value={formData.dateDepense}
                  onChange={e => setFormData({ ...formData, dateDepense: e.target.value })}
                  className={`${inp} pl-12`}
                />
              </div>
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Mode de Paiement</label>
              <div className="relative">
                <CreditCard className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                <select
                  value={formData.modePaiement}
                  onChange={e => setFormData({ ...formData, modePaiement: e.target.value as any })}
                  className={`${inp} pl-12`}
                  required
                >
                  <option value="ESPECES">Espèces</option>
                  <option value="CARTE">Carte Bancaire</option>
                  <option value="VIREMENT">Virement</option>
                  <option value="CHEQUE">Chèque</option>
                </select>
              </div>
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
                {formData.type === 'REMBOURSEMENT' ? 'Motif du Remboursement' : 'Description / Libellé'}
              </label>
              <div className="relative">
                <FileText className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className={`${inp} pl-12`}
                  placeholder={formData.type === 'REMBOURSEMENT' ? "Ex: Arrêt de formation" : "Ex: Réparation Freins Peugeot 208"}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-50 transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 px-6 py-3 text-white rounded-xl font-bold transition shadow-lg disabled:opacity-50 ${formData.type === 'REMBOURSEMENT' ? 'bg-red-600 hover:bg-red-700 shadow-red-100' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-100'}`}
            >
              {loading ? 'Enregistrement...' : 'Valider'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
