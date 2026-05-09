import api from './api';

export const seanceConduiteService = {
  async marquerPresence(id: number, statut: 'PRESENT' | 'ABSENT'): Promise<void> {
    await api.put(`/seances-conduite/${id}/presence`, null, { params: { statut } });
  },

  async annulerSeance(id: number, raison: string): Promise<void> {
    await api.put(`/seances-conduite/${id}/annuler`, null, { params: { raison } });
  },

  async createSeance(data: { contratId: number, dateDebut: string, remarques?: string, lieuRendezVous?: string }): Promise<void> {
    await api.post('/seances-conduite', data);
  },

  async getUpcomingSessions(): Promise<any[]> {
    const response = await api.get('/seances-conduite/prochaines');
    return response.data;
  }
};
