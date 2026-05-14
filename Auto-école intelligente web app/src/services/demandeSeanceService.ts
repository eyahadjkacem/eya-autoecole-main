import api from './api';

export interface DemandeSeanceDTO {
  id: number;
  dateDemande: string;
  dateSeanceDemandee: string;
  statut: 'EN_ATTENTE' | 'APPROUVEE' | 'MODIFIEE' | 'ACCEPTEE_PAR_ELEVE' | 'REFUSEE' | 'ANNULEE_PAR_ELEVE' | 'VALIDEE';
  commentaire: string | null;
  lieuRendezVous: string | null;
  eleveId: number;
  eleveNom: string;
  solde: number;
}

export const demandeSeanceService = {
  // ─── ÉLÈVE ───────────────────────────────────────────────────────────────────

  async getMesDemandes(): Promise<DemandeSeanceDTO[]> {
    const response = await api.get('/demandes-seance/mes-demandes');
    return response.data;
  },

  async create(data: { dateSeanceDemandee: string; commentaire?: string; lieuRendezVous?: string }): Promise<DemandeSeanceDTO> {
    const response = await api.post('/demandes-seance', data);
    return response.data;
  },

  async annulerParEleve(id: number): Promise<void> {
    await api.put(`/demandes-seance/${id}/annuler`);
  },

  async accepterProposition(id: number): Promise<void> {
    await api.put(`/demandes-seance/${id}/accepter-proposition`);
  },

  async refuserProposition(id: number): Promise<void> {
    await api.put(`/demandes-seance/${id}/refuser-proposition`);
  },

  // ─── MONITEUR ────────────────────────────────────────────────────────────────

  async getDemandesMoniteur(): Promise<DemandeSeanceDTO[]> {
    const response = await api.get('/demandes-seance/moniteur/en-attente');
    return response.data;
  },

  async approuver(id: number): Promise<void> {
    await api.put(`/demandes-seance/${id}/approuver`);
  },

  async valider(id: number): Promise<void> {
    await api.put(`/demandes-seance/${id}/valider`);
  },

  async refuser(id: number, raison?: string): Promise<void> {
    await api.put(`/demandes-seance/${id}/refuser`, null, { params: { raison } });
  },

  async modifier(id: number, data: { dateSeanceDemandee: string; commentaire?: string; lieuRendezVous?: string }): Promise<void> {
    await api.put(`/demandes-seance/${id}/modifier`, data);
  },
};
