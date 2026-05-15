import React from 'react';
import { Users } from 'lucide-react';
import { ContratDTO } from '../../../services/contratService';

interface ElevesTabProps {
  mesContrats: ContratDTO[];
}

export function ElevesTab({ mesContrats }: ElevesTabProps) {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Suivi des Contrats Élèves</h2>
            <p className="text-sm text-gray-500 mt-1">Liste des élèves sous votre supervision pour le code</p>
          </div>
          <div className="bg-orange-50 px-4 py-2 rounded-xl border border-orange-100">
            <span className="text-orange-700 font-bold">{mesContrats.length}</span>
            <span className="text-orange-600 text-sm ml-2 font-medium">Contrats actifs</span>
          </div>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Élève</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Contact</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">N° Contrat</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Permis</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Séances Code</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {mesContrats.length > 0 ? (
                mesContrats.map((contrat) => (
                  <tr key={contrat.id} className="hover:bg-orange-50/30 transition group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-700 font-bold text-sm border border-orange-200">
                          {contrat.eleveNom.charAt(0)}
                        </div>
                        <span className="font-bold text-gray-900">{contrat.eleveNom}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="space-y-1">
                        <p className="text-sm text-gray-600 flex items-center gap-2">
                          <span className="text-gray-400">📞</span> {contrat.eleveTelephone || 'N/A'}
                        </p>
                        <p className="text-[10px] text-gray-400 flex items-center gap-2">
                          <span className="text-gray-400">📧</span> {contrat.eleveEmail || 'N/A'}
                        </p>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm font-medium text-gray-600">
                      {contrat.numeroContrat}
                    </td>
                    <td className="px-8 py-5">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-50 text-orange-700 rounded-lg text-xs font-bold border border-orange-100">
                        {contrat.permisLibelle}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center font-black text-gray-900">
                          {contrat.nbSeancesCode}
                        </div>
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full max-w-[60px] overflow-hidden">
                          <div
                            className="h-full bg-orange-500 rounded-full"
                            style={{ width: `${Math.min((contrat.nbSeancesCode / 20) * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${contrat.statut.includes('REUSSI') ? 'bg-green-50 text-green-700 border-green-200' :
                          contrat.statut === 'ACTIF' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            'bg-gray-50 text-gray-500 border-gray-200'
                        }`}>
                        {contrat.statut}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-8 py-12 text-center text-gray-400 italic">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="w-8 h-8 text-gray-200" />
                      <p>Aucun contrat ne vous est encore affecté pour le code.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="md:hidden p-4 space-y-4">
          {mesContrats.map((contrat) => (
            <div key={contrat.id} className="bg-gray-50 rounded-2xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-700 font-bold text-sm">
                  {contrat.eleveNom.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{contrat.eleveNom}</h4>
                  <p className="text-xs text-gray-500">{contrat.numeroContrat}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-white p-2 rounded-lg border border-gray-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold">Permis</p>
                  <p className="text-xs font-bold text-orange-600">{contrat.permisLibelle}</p>
                </div>
                <div className="bg-white p-2 rounded-lg border border-gray-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold">Séances</p>
                  <p className="text-xs font-bold text-gray-900">{contrat.nbSeancesCode} effectuées</p>
                </div>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2 text-gray-600">
                  <span>📞 {contrat.eleveTelephone || 'N/A'}</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${contrat.statut.includes('REUSSI') ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                  {contrat.statut}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
