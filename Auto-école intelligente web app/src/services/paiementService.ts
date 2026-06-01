import api from './api';

export interface PaiementDTO {
  id: number;
  montant: number;
  datePaiement: string;
  modePaiement: string;
  statut: string;
  numeroRecu: string;
  remarques: string;
  eleveId: number;
  eleveNom: string;
  contratId: number;
  contratNumero: string;
}

export const paiementService = {
  async getAll(): Promise<PaiementDTO[]> {
    const response = await api.get('/paiements');
    return response.data;
  },

  async getByContrat(contratId: number): Promise<PaiementDTO[]> {
    const response = await api.get(`/paiements/contrat/${contratId}`);
    return response.data;
  },

  async create(data: { eleveId: number; contratId: number; montant: number; modePaiement: string; statut?: string; remarques?: string }): Promise<PaiementDTO> {
    const response = await api.post('/paiements', data);
    return response.data;
  },

  async rembourser(data: { eleveId: number; contratId: number; montant: number; modePaiement: string; motif: string }): Promise<PaiementDTO> {
    const response = await api.post('/paiements/remboursement', data);
    return response.data;
  },

  async valider(id: number): Promise<PaiementDTO> {
    const response = await api.put(`/paiements/${id}/valider`);
    return response.data;
  },
};
