import api from './api';

export interface DepenseDTO {
  id: number;
  type: 'VEHICULE' | 'PERSONNEL' | 'ECOLE' | 'AUTRE' | 'REMBOURSEMENT';
  contratId?: number;
  montant: number;
  dateDepense: string;
  description: string;
  modePaiement: 'ESPECES' | 'CARTE' | 'VIREMENT' | 'CHEQUE';
}

export const depenseService = {
  async getAll(): Promise<DepenseDTO[]> {
    const response = await api.get('/depenses');
    return response.data;
  },

  async create(data: Omit<DepenseDTO, 'id'>): Promise<DepenseDTO> {
    const response = await api.post('/depenses', data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/depenses/${id}`);
  },

  async getByContrat(contratId: number): Promise<DepenseDTO[]> {
    const response = await api.get(`/depenses/contrat/${contratId}`);
    return response.data;
  },

  async rembourser(data: {
    eleveId: number;
    contratId: number;
    montant: number;
    modePaiement: string;
    motif: string;
  }): Promise<DepenseDTO> {
    const response = await api.post('/depenses/remboursement', data);
    return response.data;
  }
};
