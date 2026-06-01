import { useState, useEffect } from 'react';
import { Modal } from '../../shared/Modal';
import { EleveDTO } from '../../../services/eleveService';
import { contratService, ContratDTO } from '../../../services/contratService';
import { paiementService, PaiementDTO } from '../../../services/paiementService';
import { User, FileText, DollarSign, Calendar, Phone, Mail, MapPin, CreditCard } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  eleve: EleveDTO | null;
}

export function ViewEleveModal({ isOpen, onClose, eleve }: Props) {
  const [contrats, setContrats] = useState<ContratDTO[]>([]);
  const [paiements, setPaiements] = useState<PaiementDTO[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && eleve) {
      setLoading(true);
      Promise.all([
        contratService.getByEleve(eleve.id),
        paiementService.getAll(),
      ]).then(([c, p]) => {
        setContrats(c);
        // Filter payments client-side (API doesn't have eleve info on paiement due to @JsonIgnore)
        setPaiements(p);
      }).finally(() => setLoading(false));
    }
  }, [isOpen, eleve]);

  if (!eleve) return null;

  const statusColor = (statut: string) => {
    switch (statut) {
      case 'EN_FORMATION': return 'bg-green-100 text-green-700';
      case 'CODE_REUSSI': return 'bg-blue-100 text-blue-700';
      case 'PERMIS_OBTENU': return 'bg-purple-100 text-purple-700';
      case 'ARCHIVE': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Dossier Élève">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-2xl">
            {eleve.prenom.charAt(0)}
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">{eleve.prenom} {eleve.nom}</h3>
            <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium ${statusColor(eleve.statut)}`}>
              {eleve.statut}
            </span>
          </div>
        </div>

        {/* Personal info */}
        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <h4 className="font-semibold text-gray-900 text-sm mb-3">Informations Personnelles</h4>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <CreditCard className="w-4 h-4" />
              <span>CIN: <strong className="text-gray-900">{eleve.cin || '-'}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>Âge: <strong className="text-gray-900">{eleve.age || '-'} ans</strong></span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Phone className="w-4 h-4" />
              <span>{eleve.telephone || '-'}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Mail className="w-4 h-4" />
              <span>{eleve.email || '-'}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600 col-span-2">
              <MapPin className="w-4 h-4" />
              <span>{eleve.adresse || '-'}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>Inscrit le: <strong className="text-gray-900">{eleve.dateInscription || '-'}</strong></span>
            </div>
            {eleve.dateObtentionPermisB && (
              <div className="flex items-center gap-2 text-gray-600 col-span-2 pt-2 border-t">
                <FileText className="w-4 h-4" />
                <span>Permis B obtenu le <strong className="text-gray-900">{eleve.dateObtentionPermisB}</strong></span>
              </div>
            )}
          </div>
        </div>

        {/* Contrats */}
        {!loading && contrats.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 text-sm mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4" /> Contrats
            </h4>
            <div className="space-y-2">
              {contrats.map(c => (
                <div key={c.id} className="flex items-center justify-between bg-white rounded-lg p-3 border">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{c.numeroContrat}</p>
                    <p className="text-xs text-gray-500">
                      {c.permisLibelle || 'Permis'} <br/>
                      Conduite: {c.moniteurNom || '-'} | Code: {c.formateurCodeNom || '-'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900 text-sm">{c.montantTotal} TND</p>
                    <span className={`text-xs font-medium ${c.termine ? 'text-gray-500' : 'text-green-600'}`}>
                      {c.termine ? 'Terminé' : 'En cours'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button onClick={onClose}
          className="w-full py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium text-sm">
          Fermer
        </button>
      </div>
    </Modal>
  );
}
