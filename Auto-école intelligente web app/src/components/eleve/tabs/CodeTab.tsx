import React from 'react';
import { FileText } from 'lucide-react';
import { WeeklySchedule } from '../../shared/WeeklySchedule';
import { MobileWeeklySchedule } from '../../mobile/MobileWeeklySchedule';
import { ContratDTO } from '../../../services/contratService';

interface CodeTabProps {
  contrat: ContratDTO | null;
  fetchTrainerCodePlanning: (weekStart: string) => Promise<any>;
  handleEventClick: (event: any) => void;
}

export const CodeTab: React.FC<CodeTabProps> = ({
  contrat,
  fetchTrainerCodePlanning,
  handleEventClick
}) => {
  return (
    <div className="animate-in fade-in duration-500 space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <FileText className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">📚 Inscriptions Code</h2>
              <p className="text-sm text-gray-600">Formateur: <strong>{contrat?.formateurCodeNom || 'Non assigné'}</strong></p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-400"></span> Disponible</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-600"></span> Inscrit</span>
          </div>
        </div>

        {!contrat?.formateurCodeId ? (
          <div className="p-4 bg-yellow-50 border border-yellow-100 rounded-lg text-yellow-800 text-sm">
            Vous n'avez pas de formateur de code assigné.
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <WeeklySchedule
                fetchEvents={fetchTrainerCodePlanning}
                onEventClick={handleEventClick}
                title="Planning Séances de Code"
              />
            </div>
            <div className="md:hidden">
              <MobileWeeklySchedule
                fetchEvents={fetchTrainerCodePlanning}
                onEventClick={handleEventClick}
                title="Planning Séances de Code"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};
