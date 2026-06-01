import api from './api';

export interface SeanceCodeRequest {
  dateDebut: string;
  capaciteMax: number;
}

export interface EleveResponse {
  id: number;
  nom: string;
  prenom: string;
  telephone: string;
  email?: string;
  contratId?: number;
}

export interface InscriptionSeanceResponse {
  id: number;
  eleve: EleveResponse;
  statutPresence: string;
}

export interface SeanceCodeResponse {
  id: number;
  dateDebut: string;
  dateFin: string;
  statut: string;
  formateurId: number;
  formateurNom: string;
  nombreInscrits: number;
  capaciteMax: number;
}

export const seanceCodeService = {
  async create(data: SeanceCodeRequest): Promise<SeanceCodeResponse> {
    const response = await api.post<SeanceCodeResponse>('/seances-code', data);
    return response.data;
  },

  async getMesSeances(): Promise<SeanceCodeResponse[]> {
    const response = await api.get<SeanceCodeResponse[]>('/seances-code/mes-seances');
    return response.data;
  },

  async getSeancesDisponibles(): Promise<SeanceCodeResponse[]> {
    const response = await api.get<SeanceCodeResponse[]>('/seances-code/eleve/disponibles');
    return response.data;
  },

  async getMesInscriptions(): Promise<SeanceCodeResponse[]> {
    const response = await api.get<SeanceCodeResponse[]>('/seances-code/eleve/mes-inscriptions');
    return response.data;
  },

  async inscrire(seanceId: number): Promise<void> {
    await api.post(`/seances-code/eleve/inscrire/${seanceId}`);
  },

  async desinscrire(seanceId: number): Promise<void> {
    await api.delete(`/seances-code/eleve/desinscrire/${seanceId}`);
  },
  
  async getInscrits(seanceId: number): Promise<InscriptionSeanceResponse[]> {
    const response = await api.get<InscriptionSeanceResponse[]>(`/seances-code/${seanceId}/inscrits`);
    return response.data;
  },

  async getMesEleves(): Promise<EleveResponse[]> {
    const response = await api.get<EleveResponse[]>('/seances-code/mes-eleves');
    return response.data;
  },

  async enregistrerPresences(data: { seanceId: number, presences: Record<number, boolean> }): Promise<void> {
    await api.post('/seances-code/presences', data);
  },

  async creerExamen(data: { contratIds: number[], dateExamen: string, heureExamen: string, centreExamen?: string, remarques?: string }): Promise<void> {
    await api.post('/examens-code/creer', data);
  },

  async annulerExamen(contratId: number): Promise<void> {
    await api.delete(`/examens-code/annuler/${contratId}`);
  },

  async enregistrerResultat(data: { contratId: number, resultat: string }): Promise<void> {
    await api.post('/examens-code/resultat', data);
  },

  async modifierExamen(data: { contratId: number, dateExamen: string, heureExamen: string, centreExamen?: string, remarques?: string }): Promise<void> {
    await api.put('/examens-code/modifier', data);
  },

  async getDernierExamen(contratId: number): Promise<any | null> {
    const response = await api.get<any>(`/examens-code/dernier/${contratId}`);
    return response.data;
  },

  async getHistoriqueExamens(contratId: number): Promise<any[]> {
    const response = await api.get<any[]>(`/examens-code/historique/${contratId}`);
    return response.data;
  },

  async getMesExamensPlanifies(): Promise<any[]> {
    const response = await api.get<any[]>(`/examens-code/mes-examens-planifies`);
    return response.data;
  },

  async getContratsByEleve(eleveId: number): Promise<any[]> {
    const response = await api.get<any[]>(`/contrats/eleve/${eleveId}`);
    return response.data;
  },

  async annuler(id: number): Promise<void> {
    await api.put(`/seances-code/${id}/annuler`);
  },
};
