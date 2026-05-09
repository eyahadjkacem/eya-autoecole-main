import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/authService';
import { LogIn } from 'lucide-react';

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loginInput, setLoginInput] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await login(loginInput, password);
      const path = authService.getRolePath(response.role);
      navigate(path);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (user: string, pass: string) => {
    setLoginInput(user);
    setPassword(pass);
    setError('');
    setLoading(true);
    try {
      const response = await login(user, pass);
      const path = authService.getRolePath(response.role);
      navigate(path);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { label: 'Admin', login: 'admin', pass: 'admin123', color: 'bg-blue-600 hover:bg-blue-700' },
    { label: 'Secrétaire', login: 'fatma', pass: 'fatma123', color: 'bg-purple-600 hover:bg-purple-700' },
    { label: 'Moniteur', login: 'karim', pass: 'karim123', color: 'bg-green-600 hover:bg-green-700' },
    { label: 'Formateur', login: 'ahmed', pass: 'ahmed123', color: 'bg-orange-600 hover:bg-orange-700' },
    { label: 'Élève', login: 'amira', pass: 'amira123', color: 'bg-cyan-600 hover:bg-cyan-700' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
      <div className="w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Auto-École Intelligente</h1>
          <p className="text-blue-200">Plateforme de gestion complète - Tunisie</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Connexion</h2>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Login</label>
              <input
                type="text"
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                placeholder="Votre identifiant"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                placeholder="Votre mot de passe"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <LogIn className="w-5 h-5" />
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center mb-3">Accès rapide (démo)</p>
            <div className="grid grid-cols-3 gap-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.login}
                  onClick={() => quickLogin(account.login, account.pass)}
                  disabled={loading}
                  className={`${account.color} text-white text-xs py-2 px-2 rounded-lg transition font-medium disabled:opacity-50`}
                >
                  {account.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-blue-200 text-sm">
          © 2026 Auto-École Intelligente - Tous droits réservés
        </p>
      </div>
    </div>
  );
}
