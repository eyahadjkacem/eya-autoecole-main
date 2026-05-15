import React from 'react';
import { Car } from 'lucide-react';
import { WeeklySchedule } from '../../shared/WeeklySchedule';
import { MobileWeeklySchedule } from '../../mobile/MobileWeeklySchedule';
import { ContratDTO } from '../../../services/contratService';

interface PlanningTabProps {
  contrat: ContratDTO | null;
  fetchMyPlanning: (weekStart: string) => Promise<any>;
  refreshTrigger: number;
}

export const PlanningTab: React.FC<PlanningTabProps> = ({ contrat, fetchMyPlanning, refreshTrigger }) => {
  return (
    <div className="animate-in fade-in duration-500">
      <div className="hidden md:block">
        <WeeklySchedule fetchEvents={fetchMyPlanning} refreshTrigger={refreshTrigger} />
      </div>
      <div className="md:hidden">
        <MobileWeeklySchedule fetchEvents={fetchMyPlanning} refreshTrigger={refreshTrigger} />
      </div>
    </div>
  );
};
