import React from 'react';
import { Plus } from 'lucide-react';
import { WeeklySchedule } from '../../shared/WeeklySchedule';
import { MobileWeeklySchedule } from '../../mobile/MobileWeeklySchedule';
import { planningService, PlanningEvent } from '../../../services/planningService';

interface PlanningTabProps {
  planningEvents: PlanningEvent[];
  onAddSeance: () => void;
  onCancelSeance: (id: string) => void;
}

export function PlanningTab({ planningEvents, onAddSeance, onCancelSeance }: PlanningTabProps) {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Planning des Cours de Code</h2>
        <button
          onClick={onAddSeance}
          className="bg-orange-600 text-white px-6 py-2 rounded-xl hover:bg-orange-700 transition-all font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-orange-100"
        >
          <Plus className="w-4 h-4" /> Ajouter Séance
        </button>
      </div>
      
      <div className="mb-8">
        <div className="hidden md:block">
          <WeeklySchedule
            fetchEvents={async (ws) => planningService.getFormateurPlanning(ws)}
            currentWeek="Semaine actuelle"
            onCancelEvent={onCancelSeance}
            refreshTrigger={planningEvents.length}
          />
        </div>
        <div className="md:hidden">
          <MobileWeeklySchedule
            fetchEvents={async (ws) => planningService.getFormateurPlanning(ws)}
            onCancelEvent={onCancelSeance}
            refreshTrigger={planningEvents.length}
          />
        </div>
      </div>
    </div>
  );
}
