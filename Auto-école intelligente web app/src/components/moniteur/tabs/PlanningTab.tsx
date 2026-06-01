import React from 'react';
import { Calendar, Users, Clock, Car, Plus } from 'lucide-react';
import { WeeklySchedule } from '../../shared/WeeklySchedule';
import { MobileWeeklySchedule } from '../../mobile/MobileWeeklySchedule';
import { planningService } from '../../../services/planningService';
import { EleveDTO } from '../../../services/eleveService';
import { VehiculeDTO } from '../../../services/vehiculeService';

interface PlanningTabProps {
  mesSeances: any[];
  mesEleves: EleveDTO[];
  monVehicule: VehiculeDTO | null;
  refreshTrigger: number;
  onAddSeance: () => void;
  onEventClick: (event: any) => void;
}

export function PlanningTab({ 
  mesSeances, 
  mesEleves, 
  monVehicule, 
  refreshTrigger, 
  onAddSeance,
  onEventClick
}: PlanningTabProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Mon Planning</h2>
        <button
          onClick={onAddSeance}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
        >
          <Plus className="w-5 h-5" />
          Ajouter Séance
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Séances Aujourd'hui</p>
              <p className="text-3xl font-bold text-gray-900">
                {mesSeances.filter(s => s.date === new Date().toISOString().split('T')[0]).length}
              </p>
            </div>
            <div className="bg-green-50 p-3 rounded-xl text-green-600">
              <Calendar className="w-6 h-6" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Suivi des Contrats</p>
              <p className="text-3xl font-bold text-gray-900">{mesEleves.length}</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Heures (Semaine)</p>
              <p className="text-3xl font-bold text-gray-900">{mesSeances.length}</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-xl text-purple-600">
              <Clock className="w-6 h-6" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Véhicule</p>
              <p className="text-lg font-bold text-gray-900">{monVehicule?.immatriculation || "Non assigné"}</p>
            </div>
            <div className="bg-orange-50 p-3 rounded-xl text-orange-600">
              <Car className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="hidden md:block">
          <WeeklySchedule
            fetchEvents={async (weekStartStr) => {
              return await planningService.getMonPlanningMoniteur(weekStartStr);
            }}
            refreshTrigger={refreshTrigger}
            currentWeek="Mon Planning"
            onEventClick={(event) => {
              onEventClick({
                id: parseInt(event.id.split('-')[1]),
                eleveNom: event.title,
                date: event.date,
                heure: event.startTime,
                lieuRendezVous: event.location,
                remarques: event.remarques
              });
            }}
          />
        </div>
        <div className="md:hidden">
          <MobileWeeklySchedule
            fetchEvents={async (weekStartStr) => {
              return await planningService.getMonPlanningMoniteur(weekStartStr);
            }}
            refreshTrigger={refreshTrigger}
            onEventClick={(event) => {
              onEventClick({
                id: parseInt(event.id.split('-')[1]),
                eleveNom: event.title,
                date: event.date,
                heure: event.startTime,
                lieuRendezVous: event.location,
                remarques: event.remarques
              });
            }}
          />
        </div>
      </div>
    </div>
  );
}
