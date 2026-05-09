import api from './api';

export interface DocumentResponse {
  id: number;
  type: string;
  statut: string;
  commentaireRefus?: string;
  nomDoc: string;
  taille: number;
  dateUpload: string;
  eleveId: number;
}

export const documentService = {
  async upload(eleveId: number, file: File, type: string): Promise<DocumentResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('eleveId', eleveId.toString());
    formData.append('type', type);

    const response = await api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async getByEleve(eleveId: number): Promise<DocumentResponse[]> {
    const response = await api.get(`/documents/eleve/${eleveId}`);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/documents/${id}`);
  },

  async valider(id: number): Promise<void> {
    await api.put(`/documents/${id}/valider`);
  },

  async refuser(id: number, motif: string): Promise<void> {
    await api.put(`/documents/${id}/refuser`, null, {
      params: { motif }
    });
  },

  async download(id: number, filename: string): Promise<void> {
    const response = await api.get(`/documents/${id}/download`, {
      responseType: 'blob',
    });
    
    // Créer un lien temporaire pour déclencher le téléchargement
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  async view(id: number): Promise<void> {
    const response = await api.get(`/documents/${id}/download`, {
      responseType: 'blob',
    });
    
    const blob = response.data;
    const url = window.URL.createObjectURL(blob);
    window.open(url, '_blank');
    // On ne révoque pas l'URL immédiatement sinon l'onglet vide ne pourra pas charger le fichier
    setTimeout(() => window.URL.revokeObjectURL(url), 10000);
  },

  getDownloadUrl(id: number): string {
    return `${api.defaults.baseURL}/documents/${id}/download`;
  }
};
