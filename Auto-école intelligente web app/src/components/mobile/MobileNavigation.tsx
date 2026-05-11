import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export interface MobileTab {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: number | string;
}

interface MobileNavigationProps {
  tabs?: MobileTab[];
  activeTab?: string;
  onTabSelect?: (id: string) => void;
}

export function MobileNavigation({ tabs, activeTab, onTabSelect }: MobileNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!tabs || tabs.length === 0) return null;

  return (
    <div className="md:hidden">
      {/* Burger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="p-2 text-gray-600 hover:text-blue-600 rounded-lg transition"
        aria-label="Ouvrir le menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Overlay Menu */}
      {isOpen && (
        <div className="fixed inset-0 z-[60] bg-white flex flex-col animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <span className="text-xl font-bold text-gray-900">Menu</span>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full bg-gray-50 transition"
              aria-label="Fermer le menu"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto py-4">
            <div className="flex flex-col space-y-2 px-4">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      if (onTabSelect) onTabSelect(tab.id);
                      setIsOpen(false);
                    }}
                    className={`flex items-center gap-4 px-4 py-4 rounded-xl font-semibold transition-all ${
                      isActive 
                        ? 'bg-blue-50 text-blue-600 shadow-sm' 
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${isActive ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 text-left">{tab.label}</div>
                    {tab.badge !== undefined && tab.badge !== 0 && (
                      <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
