import { useNavigate } from 'react-router';
import { LogOut, Settings } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { NotificationBell } from './NotificationBell';
import { MobileNavigation, MobileTab } from '../mobile/MobileNavigation';

interface HeaderProps {
  title: string;
  userName?: string;
  role?: string;
  tabs?: MobileTab[];
  activeTab?: string;
  onTabSelect?: (id: string) => void;
}

export function Header({ title, userName, role, tabs, activeTab, onTabSelect }: HeaderProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const displayName = userName || user?.nomComplet || 'Utilisateur';
  const displayRole = role || user?.role || '';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MobileNavigation tabs={tabs} activeTab={activeTab} onTabSelect={onTabSelect} />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
              <p className="text-sm text-gray-600">{displayRole}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <NotificationBell />
            {(displayRole === 'Administrateur' || user?.role === 'ADMIN') && (
              <button 
                onClick={() => navigate('/admin/configuration')}
                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                title="Configuration Planning"
              >
                <Settings className="w-6 h-6" />
              </button>
            )}
            <div className="hidden sm:flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">{displayName}</p>
                <p className="text-xs text-gray-600">{displayRole}</p>
              </div>
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                {displayName.charAt(0)}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
              title="Déconnexion"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
