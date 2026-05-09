import api from './api';

export interface PlanningEvent {
  id: string;
  type: 'cours_conduite' | 'cours_code' | 'exam_code' | 'exam_conduite';
  title: string;
  instructor: string;
  date: string;
  day: string;
  startTime: string;
  endTime: string;
  location?: string;
  vehicle?: string;
  remarques?: string;
  subtitle?: string;
  nbInscrits?: number;
  capaciteMax?: number;
  estInscrit?: boolean;
  statut?: string;
}

export const planningService = {
  async getWeekPlanning(weekStart: string): Promise<PlanningEvent[]> {
    const response = await api.get('/planning', { params: { weekStart } });
    return response.data;
  },

  async getMoniteurPlanning(moniteurId: number, weekStart: string): Promise<PlanningEvent[]> {
    const response = await api.get(`/planning/moniteur/${moniteurId}`, { params: { weekStart } });
    return response.data;
  },

  async getMonPlanning(weekStart: string, contratId?: number): Promise<PlanningEvent[]> {
    const response = await api.get('/planning/mon-planning', { params: { weekStart, contratId } });
    return response.data;
  },

  async getFormateurPlanning(weekStart: string): Promise<PlanningEvent[]> {
    const response = await api.get('/planning/formateur', { params: { weekStart } });
    return response.data;
  },

  async getFormateurPlanningById(formateurId: number, weekStart: string): Promise<PlanningEvent[]> {
    const response = await api.get(`/planning/formateur/${formateurId}`, { params: { weekStart } });
    return response.data;
  },

  async getMonPlanningMoniteur(weekStart: string): Promise<PlanningEvent[]> {
    const response = await api.get('/planning/moniteur/mon-planning', { params: { weekStart } });
    return response.data;
  },
};
