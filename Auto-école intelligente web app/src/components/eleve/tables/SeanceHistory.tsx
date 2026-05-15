import React from 'react';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { ContratDTO } from '../../../services/contratService';

interface SeanceHistoryProps {
  historique: ContratDTO['historiqueSeances'];
}

export const SeanceHistory: React.FC<SeanceHistoryProps> = ({ historique }) => {
  const sortedHistory = [...(historique || [])].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="divide-y divide-gray-50">
        {sortedHistory.map((s, idx) => (
          <div key={idx} className="p-4 hover:bg-gray-50/50 transition flex items-center justify-between group">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.statutPresence === 'PRESENT' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                {s.statutPresence === 'PRESENT' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">{s.type}</p>
                <p className="text-[10px] text-gray-400 font-medium">
                  {new Date(s.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className={`text-[10px] font-black uppercase tracking-widest ${s.statutPresence === 'PRESENT' ? 'text-green-600' : 'text-red-600'}`}>
                {s.statutPresence === 'PRESENT' ? 'Présent' : 'Absent'}
              </p>
              <p className="text-[10px] text-gray-400 italic">{s.statutSeance}</p>
            </div>
          </div>
        ))}
        {sortedHistory.length === 0 && (
          <div className="p-10 text-center text-gray-400 text-xs italic">
            Aucun historique de séance disponible
          </div>
        )}
      </div>
    </div>
  );
};
