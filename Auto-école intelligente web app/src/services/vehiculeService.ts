import api from './api';

export interface VehiculeDTO {
  id: number;
  immatriculation: string;
  marque: string;
  modele: string;
  dateAchat: string;
  kilometrage: number;
  permis: { id: number; code: string; libelle: string } | null;
  prochaineVignette: string;
  prochaineVisite: string;
  statut: string;
}

export const vehiculeService = {
  async getAll(): Promise<VehiculeDTO[]> {
    const response = await api.get('/vehicules');
    return response.data;
  },

  async getMonVehicule(): Promise<VehiculeDTO | null> {
    const response = await api.get('/vehicules/mon-vehicule');
    return response.data;
  },

  async getById(id: number): Promise<VehiculeDTO> {
    const response = await api.get(`/vehicules/${id}`);
    return response.data;
  },

  async create(data: VehiculeFormData): Promise<VehiculeDTO> {
    const response = await api.post('/vehicules', data);
    return response.data;
  },

  async update(id: number, data: VehiculeFormData): Promise<VehiculeDTO> {
    const response = await api.put(`/vehicules/${id}`, data);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/vehicules/${id}`);
  },

  async updateStatut(id: number, statut: string, commentaire: string): Promise<VehiculeDTO> {
    const response = await api.put(`/vehicules/${id}/statut`, null, {
      params: { statut, commentaire }
    });
    return response.data;
  },
};

export interface VehiculeFormData {
  immatriculation: string;
  marque: string;
  modele?: string;
  dateAchat?: string;
  kilometrage?: number;
  permisId?: number;
  prochaineVignette?: string;
  prochaineVisite?: string;
}
