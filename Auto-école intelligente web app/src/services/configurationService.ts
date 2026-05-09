import api from './api';

export interface ConfigurationDTO {
  id: number;
  dureeSeanceConduite: number;
  dureeSeanceCode: number;
  tarifExamenCode: number;
  tarifExamenCirculation: number;
  tarifExamenPark: number;
}

export const configurationService = {
  async get(): Promise<ConfigurationDTO> {
    const response = await api.get('/configuration');
    return response.data;
  },

  async update(data: Partial<ConfigurationDTO>): Promise<ConfigurationDTO> {
    const response = await api.put('/configuration', data);
    return response.data;
  },
};
