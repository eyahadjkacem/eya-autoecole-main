import api from './api';

export interface DashboardStats {
  elevesActifs: number;
  totalEleves: number;
  elevesReussis: number;
  totalRevenu: number;
  totalSeancesConduite: number;
  totalVehicules: number;
  totalMoniteurs: number;
  totalFormateurs: number;
  tauxReussite: number;
}

export const statsService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await api.get('/stats');
    return response.data;
  },
};
