import api from './api';

export interface SeanceHistoriqueDTO {
  id: number;
  date: string;
  type: 'CONDUITE' | 'CODE';
  statutPresence: string;
  statutSeance: string;
}

export interface ContratDTO {
  id: number;
  numeroContrat: string;
  dateGeneration: string;
  statut: string;
  termine: boolean;
  conditions: string | null;
  tarifSeanceConduite: number;
  tarifSeanceCode: number;
  nbSeancesConduite: number;
  nbSeancesCode: number;
  nbSeancesConduiteAbsent?: number;
  nbSeancesCodeAbsent?: number;
  datesAbsencesConduite?: string[];
  datesAbsencesCode?: string[];
  historiqueSeances?: SeanceHistoriqueDTO[];
  totalConduite: number;
  totalCode: number;
  totalExamens: number;
  montantTotal: number;
  totalPaye: number;
  totalRembourse: number;
  solde: number;
  eleveId: number;
  eleveNom: string;
  eleveTelephone?: string;
  eleveEmail?: string;
  moniteurId: number | null;
  moniteurNom: string | null;
  permisId: number | null;
  permisLibelle: string | null;
  formateurCodeId?: number;
  formateurCodeNom?: string;
  dateObtentionPermisB?: string;
  numeroPermisB?: string;
}

export interface ContratRequest {
  eleveId: number;
  moniteurId: number;
  permisId: number;
  formateurCodeId?: number;
  tarifSeanceConduite: number;
  tarifSeanceCode: number;
  conditions?: string;
  dateObtentionPermisB?: string;
  numeroPermisB?: string;
}

export const contratService = {
  async getAll(): Promise<ContratDTO[]> {
    const response = await api.get('/contrats');
    return response.data;
  },

  async getById(id: number): Promise<ContratDTO> {
    const response = await api.get(`/contrats/${id}`);
    return response.data;
  },

  async getByEleve(eleveId: number): Promise<ContratDTO[]> {
    const response = await api.get(`/contrats/eleve/${eleveId}`);
    return response.data;
  },

  async create(data: ContratRequest): Promise<ContratDTO> {
    const response = await api.post('/contrats', data);
    return response.data;
  },

  async update(id: number, data: ContratRequest): Promise<ContratDTO> {
    const response = await api.put(`/contrats/${id}`, data);
    return response.data;
  },

  async terminate(id: number): Promise<void> {
    await api.put(`/contrats/${id}/terminer`);
  },

  async getMesContratsMoniteur(): Promise<ContratDTO[]> {
    const response = await api.get('/contrats/moniteur/mes-contrats');
    return response.data;
  },
  async getMesContratsFormateurCode(): Promise<ContratDTO[]> {
    const response = await api.get('/contrats/formateur-code/mes-contrats');
    return response.data;
  },
};
