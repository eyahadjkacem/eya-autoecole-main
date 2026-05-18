import api from './api';

export interface EmployeDTO {
  id: number;
  cin: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  dateNaissance: string;
  adresse: string;
  role: string;
  dateEmbauche: string;
  anciennete: number;
  actif: boolean;
  specialites?: string[];
  specialitePermisIds?: number[];
  vehiculeId?: number;
  vehiculeImmatriculation?: string;
  login?: string;
}

export const employeService = {
  async getMoniteurs(actif?: boolean, page = 0, size = 20): Promise<{ content: EmployeDTO[]; totalElements: number }> {
    const response = await api.get('/employes/moniteurs', { params: { actif, page, size } });
    return response.data;
  },

  async getFormateurs(actif?: boolean, page = 0, size = 20): Promise<{ content: EmployeDTO[]; totalElements: number }> {
    const response = await api.get('/employes/formateurs', { params: { actif, page, size } });
    return response.data;
  },

  async getSecretaires(actif?: boolean, page = 0, size = 20): Promise<{ content: EmployeDTO[]; totalElements: number }> {
    const response = await api.get('/employes/secretaires', { params: { actif, page, size } });
    return response.data;
  },

  async create(data: any): Promise<EmployeDTO> {
    const response = await api.post('/employes', data);
    return response.data;
  },

  async update(id: number, data: any): Promise<EmployeDTO> {
    const response = await api.put(`/employes/${id}`, data);
    return response.data;
  },

  async checkDeactivation(id: number, role: string): Promise<DeactivationCheck> {
    const response = await api.get(`/employes/${id}/check-deactivation`, { params: { role } });
    return response.data;
  },

  async deactivate(id: number, role: string, reassignments?: Record<number, number>): Promise<void> {
    await api.delete(`/employes/${id}`, {
      params: { role },
      data: reassignments ? { reassignments } : undefined,
    });
  },

  async reactivate(id: number, role: string): Promise<void> {
    await api.post(`/employes/${id}/reactivate`, null, { params: { role } });
  },
};

export interface AssignmentItem {
  // Moniteur: per contract
  contratId?: number;
  numeroContrat?: string;
  eleveNom?: string;
  eleveCin?: string;
  permis?: string;
  futureSeances?: number;
  // Formateur: per session
  seanceCodeId?: number;
  date?: string;
  heure?: string;
  sujet?: string;
}

export interface DeactivationCheck {
  id: number;
  role: string;
  nom: string;
  needsReplacement: boolean;
  assignmentItems: AssignmentItem[];
  replacements: { id: number; nom: string }[];
}
