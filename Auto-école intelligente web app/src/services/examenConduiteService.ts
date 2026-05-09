import api from './api';

export interface ExamenResponse {
  id: number;
  contratId: number;
  contratNumero: string;
  eleveNom: string;
  dateExamen: string;
  heureExamen: string;
  centreExamen: string;
  type: 'CONDUITE' | 'PARC';
  statut: string;
}

export const examenConduiteService = {
  async getPlanifies(moniteurId: number): Promise<ExamenResponse[]> {
    const response = await api.get('/examens-conduite/planifies', { params: { moniteurId } });
    return response.data;
  },

  async getHistorique(contratId: number): Promise<ExamenResponse[]> {
    const response = await api.get(`/examens-conduite/historique/${contratId}`);
    return response.data;
  },

  async creerExamen(data: any): Promise<void> {
    await api.post('/examens-conduite', data);
  },

  async modifierExamen(id: number, data: any): Promise<void> {
    await api.put(`/examens-conduite/${id}`, data);
  },

  async annulerExamen(id: number): Promise<void> {
    await api.delete(`/examens-conduite/${id}`);
  },

  async enregistrerResultat(data: any): Promise<void> {
    await api.post('/examens-conduite/resultat', data);
  },
};
