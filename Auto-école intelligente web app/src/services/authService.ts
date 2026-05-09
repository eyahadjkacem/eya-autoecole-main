import api from './api';

export interface LoginRequest {
  login: string;
  motDePasse: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  userId: number;
  login: string;
  nomComplet: string;
  role: 'ADMIN' | 'SECRETAIRE' | 'MONITEUR' | 'FORMATEUR_CODE' | 'ELEVE';
}

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    const data = response.data;
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data));
    return data;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getUser(): AuthResponse | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  },

  getRolePath(role: string): string {
    switch (role) {
      case 'ADMIN': return '/admin';
      case 'SECRETAIRE': return '/secretaire';
      case 'MONITEUR': return '/moniteur';
      case 'FORMATEUR_CODE': return '/formateur';
      case 'ELEVE': return '/eleve';
      default: return '/';
    }
  },
};
