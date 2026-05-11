import { Modal } from '../shared/Modal';
import { EmployeDTO } from '../../services/employeService';
import { Phone, Mail, Calendar, CreditCard, Briefcase, Award } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  employe: EmployeDTO | null;
}

const roleColor = (role: string) => {
  switch (role) {
    case 'MONITEUR': return 'bg-green-100 text-green-700';
    case 'FORMATEUR_CODE': return 'bg-orange-100 text-orange-700';
    case 'SECRETAIRE': return 'bg-purple-100 text-purple-700';
    default: return 'bg-gray-100 text-gray-700';
  }
};

const roleLabel = (role: string) => {
  switch (role) {
    case 'MONITEUR': return 'Moniteur';
    case 'FORMATEUR_CODE': return 'Formateur Code';
    case 'SECRETAIRE': return 'Secrétaire';
    default: return role;
  }
};

export function ViewEmployeModal({ isOpen, onClose, employe }: Props) {
  if (!employe) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Fiche Employé">
      <div className="space-y-5">
        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center font-bold text-2xl ${
            employe.role === 'MONITEUR' ? 'bg-green-100 text-green-600' :
            employe.role === 'FORMATEUR_CODE' ? 'bg-orange-100 text-orange-600' :
            'bg-purple-100 text-purple-600'
          }`}>
            {employe.prenom.charAt(0)}
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">{employe.prenom} {employe.nom}</h3>
            <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium ${roleColor(employe.role)}`}>
              {roleLabel(employe.role)}
            </span>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 space-y-3 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <CreditCard className="w-4 h-4" />
            <span>CIN: <strong className="text-gray-900">{employe.cin || '-'}</strong></span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Phone className="w-4 h-4" />
            <span>{employe.telephone || '-'}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Mail className="w-4 h-4" />
            <span>{employe.email || '-'}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>Date de naissance: <strong className="text-gray-900">{employe.dateNaissance || '-'}</strong></span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <CreditCard className="w-4 h-4" />
            <span>Adresse: <strong className="text-gray-900">{employe.adresse || '-'}</strong></span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Briefcase className="w-4 h-4" />
            <span>Embauché le: <strong className="text-gray-900">{employe.dateEmbauche || '-'}</strong> ({employe.anciennete || 0} ans d'ancienneté)</span>
          </div>
          {employe.specialites && employe.specialites.length > 0 && (
            <div className="flex items-center gap-2 text-gray-600">
              <Award className="w-4 h-4" />
              <span>Spécialités: <strong className="text-gray-900">{employe.specialites.join(', ')}</strong></span>
            </div>
          )}
          {employe.nbElevesParSeanceCode != null && (
            <div className="flex items-center gap-2 text-gray-600">
              <Award className="w-4 h-4" />
              <span>Max élèves/séance: <strong className="text-gray-900">{employe.nbElevesParSeanceCode}</strong></span>
            </div>
          )}
        </div>

        <button onClick={onClose}
          className="w-full py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium text-sm">
          Fermer
        </button>
      </div>
    </Modal>
  );
}
