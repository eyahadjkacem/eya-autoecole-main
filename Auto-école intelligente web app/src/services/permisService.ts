import api from './api';

export interface PermisDTO {
  id: number;
  code: string;
  libelle: string;
  nbHeuresMinConduite: number;
  ageMinimum: number;
}

export const permisService = {
  async getAll(): Promise<PermisDTO[]> {
    const response = await api.get('/permis');
    return response.data;
  },
};
