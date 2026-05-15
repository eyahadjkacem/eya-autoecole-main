import React from 'react';
import { Users, DollarSign, Clock, CheckCircle, TrendingUp, Car } from 'lucide-react';
import { StatCard } from '../../shared/StatCard';
import { DashboardStats } from '../../../services/statsService';
import { EleveDTO } from '../../../services/eleveService';
import { VehiculeDTO } from '../../../services/vehiculeService';

interface DashboardTabProps {
  stats: DashboardStats;
  totalRevenu: number;
  totalDepense: number;
  eleves: EleveDTO[];
  vehicules: VehiculeDTO[];
  statusColor: (s: string) => string;
  vehiculeStatusColor: (s: string) => string;
}

export function DashboardTab({
  stats, totalRevenu, totalDepense, eleves, vehicules, statusColor, vehiculeStatusColor
}: DashboardTabProps) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Statistiques Générales</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Élèves Actifs" value={stats.elevesActifs} icon={Users} color="bg-blue-600" />
        <StatCard title="Revenus Totaux" value={`${totalRevenu.toLocaleString()} TND`} icon={DollarSign} color="bg-green-600" />
        <StatCard title="Séances Conduite" value={stats.totalSeancesConduite} icon={Clock} color="bg-purple-600" />
        <StatCard title="Taux de Réussite" value={`${stats.tauxReussite}%`} icon={CheckCircle} color="bg-purple-600" />
        <StatCard title="Profit Net" value={`${(totalRevenu - totalDepense).toLocaleString()} TND`} icon={TrendingUp} color="bg-green-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Activité Récente</h3>
          <div className="space-y-3">
            {eleves.slice(0, 5).map((eleve) => (
              <div key={eleve.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
                    {eleve.prenom.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{eleve.prenom} {eleve.nom}</p>
                    <p className="text-xs text-gray-600">Inscrit le {eleve.dateInscription}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor(eleve.statut)}`}>
                  {eleve.statut}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">État des Véhicules</h3>
          <div className="space-y-3">
            {vehicules.map((vehicule) => (
              <div key={vehicule.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Car className="w-8 h-8 text-gray-600" />
                  <div>
                    <p className="font-medium text-gray-900">{vehicule.marque} {vehicule.modele}</p>
                    <p className="text-xs text-gray-600">{vehicule.immatriculation}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${vehiculeStatusColor(vehicule.statut)}`}>
                  {vehicule.statut}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
