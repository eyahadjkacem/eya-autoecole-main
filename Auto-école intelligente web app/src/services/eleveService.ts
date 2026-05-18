import api from './api';

export interface EleveDTO {
  id: number;
  cin: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  dateNaissance: string;
  adresse: string;
  dateInscription: string;
  statut: string;
  age: number;
  actif: boolean;
  dateObtentionPermisB?: string;
  login?: string;
}

export const eleveService = {
  async getAll(page = 0, size = 20): Promise<{ content: EleveDTO[]; totalElements: number }> {
    const response = await api.get('/eleves', { params: { page, size } });
    return response.data;
  },

  async getById(id: number): Promise<EleveDTO> {
    const response = await api.get(`/eleves/${id}`);
    return response.data;
  },

  async getProfile(): Promise<EleveDTO> {
    const response = await api.get('/eleves/me');
    return response.data;
  },

  async search(query: string, page = 0, size = 20): Promise<{ content: EleveDTO[]; totalElements: number }> {
    const response = await api.get('/eleves/search', { params: { q: query, page, size } });
    return response.data;
  },

  async update(id: number, data: Partial<EleveDTO>): Promise<EleveDTO> {
    const response = await api.put(`/eleves/${id}`, data);
    return response.data;
  },

  async archiver(id: number): Promise<void> {
    await api.put(`/eleves/${id}/archiver`);
  },
  
  async reactiver(id: number): Promise<void> {
    await api.put(`/eleves/${id}/reactiver`);
  },

  async getMesElevesMoniteur(): Promise<EleveDTO[]> {
    const response = await api.get('/eleves/moniteur/mes-eleves');
    return response.data;
  },
};

export interface InscriptionRequest {
  prenom: string;
  nom: string;
  cin: string;
  telephone?: string;
  email?: string;
  dateNaissance?: string;
  adresse?: string;
  login: string;
  motDePasse: string;
  moniteurId: number;
  permisId: number;
  formateurCodeId?: number;
  tarifSeanceConduite?: number;
  tarifSeanceCode?: number;
  avance?: number;
  dateObtentionPermisB?: string;
  dejaInscrit?: boolean;
  soldeInitial?: number;
  dateInscriptionReelle?: string;
  dateDebutContrat?: string;
  statutInitial?: string;
  examenCodeReussi?: boolean;
  examenConduiteReussi?: boolean;
}

export const inscriptionService = {
  async inscrire(data: InscriptionRequest): Promise<EleveDTO> {
    const response = await api.post('/inscriptions', data);
    return response.data;
  },
};
