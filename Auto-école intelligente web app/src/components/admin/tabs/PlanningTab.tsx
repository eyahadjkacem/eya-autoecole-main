import React from 'react';
import { WeeklySchedule } from '../../shared/WeeklySchedule';
import { MobileWeeklySchedule } from '../../mobile/MobileWeeklySchedule';

export function PlanningTab() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Planning Général — Toutes les séances</h2>
      <div className="hidden md:block">
        <WeeklySchedule viewMode="stories" title="Planning Global" />
      </div>
      <div className="md:hidden">
        <MobileWeeklySchedule title="Planning Global" />
      </div>
    </div>
  );
}
