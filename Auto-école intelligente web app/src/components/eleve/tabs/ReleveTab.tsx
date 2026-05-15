import React from 'react';
import { Printer, Loader2, TrendingDown, Users } from 'lucide-react';
import { EleveDTO } from '../../../services/eleveService';
import { ContratDTO } from '../../../services/contratService';
import { PaiementDTO } from '../../../services/paiementService';
import { DepenseDTO } from '../../../services/depenseService';
import { PaiementHistory } from '../tables/PaiementHistory';
import { SeanceHistory } from '../tables/SeanceHistory';

interface ReleveTabProps {
  eleve: EleveDTO | null;
  contrat: ContratDTO | null;
  paiements: PaiementDTO[];
  remboursements: DepenseDTO[];
  loadingReleve: boolean;
}

export const ReleveTab: React.FC<ReleveTabProps> = ({
  eleve,
  contrat,
  paiements,
  remboursements,
  loadingReleve
}) => {
  if (!contrat) return null;

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 print:hidden">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-2">Mon Relevé de Compte</h2>
          <div className="h-1.5 w-12 bg-cyan-600 rounded-full"></div>
        </div>
        <button 
          onClick={() => window.print()} 
          className="flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition font-bold shadow-lg shadow-gray-200 active:scale-95"
        >
          <Printer className="w-5 h-5" />
          Imprimer mon Relevé (PDF)
        </button>
      </div>

      {/* Vue Impression Simplifiée (RELEVÉ FORMEL - STYLE ADMIN) */}
      <div className="hidden print:block mb-8 text-black bg-white">
        <div className="border-b-2 border-black pb-4 mb-6">
          <h1 className="text-2xl font-bold uppercase tracking-wider mb-2">Relevé de Compte Élève</h1>
          <div className="text-sm">
            <p><strong>Élève :</strong> {eleve?.prenom} {eleve?.nom}</p>
            <p><strong>Contrat :</strong> {contrat.numeroContrat} - {contrat.permisLibelle}</p>
            <p><strong>Date d'édition :</strong> {new Date().toLocaleDateString('fr-FR')}</p>
          </div>
        </div>

        <div className="space-y-6 text-sm">
          <div>
            <h4 className="font-bold text-lg mb-2 underline">Résumé Pédagogique :</h4>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Séances de conduite effectuées :</strong> {contrat.nbSeancesConduite}</li>
              {contrat.nbSeancesConduiteAbsent && contrat.nbSeancesConduiteAbsent > 0 ? (
                <li className="text-red-600">
                  <strong>Séances de conduite absentes :</strong> {contrat.nbSeancesConduiteAbsent}
                  {contrat.datesAbsencesConduite?.length ? ` (Dates : ${contrat.datesAbsencesConduite.join(', ')})` : ''}
                </li>
              ) : null}
              <li><strong>Séances de code effectuées :</strong> {contrat.nbSeancesCode}</li>
              {contrat.nbSeancesCodeAbsent && contrat.nbSeancesCodeAbsent > 0 ? (
                <li className="text-red-600">
                  <strong>Séances de code absentes :</strong> {contrat.nbSeancesCodeAbsent}
                  {contrat.datesAbsencesCode?.length ? ` (Dates : ${contrat.datesAbsencesCode.join(', ')})` : ''}
                </li>
              ) : null}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-2 underline">Résumé Financier :</h4>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Total Consommé :</strong> {contrat.montantTotal?.toLocaleString()} TND</li>
              <li>
                <strong>Solde actuel :</strong> {contrat.solde < 0 ? 'Dette de ' : 'Avance de '}
                <strong>{Math.abs(contrat.solde || 0).toLocaleString()} TND</strong>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-2 underline">Historique des Règlements :</h4>
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="border border-gray-300 px-2 py-1">Date</th>
                  <th className="border border-gray-300 px-2 py-1">Opération</th>
                  <th className="border border-gray-300 px-2 py-1">Mode</th>
                  <th className="border border-gray-300 px-2 py-1 text-right">Montant</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ...paiements.map(p => ({ date: p.datePaiement, type: 'PAIEMENT', mode: p.modePaiement, montant: p.montant })),
                  ...remboursements.map(r => ({ date: r.dateDepense, type: 'REMBOURSEMENT', mode: r.modePaiement, montant: -r.montant }))
                ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((item, idx) => (
                  <tr key={idx}>
                    <td className="border border-gray-300 px-2 py-1">{item.date}</td>
                    <td className={`border border-gray-300 px-2 py-1 font-bold ${item.type === 'PAIEMENT' ? 'text-green-600' : 'text-red-600'}`}>{item.type}</td>
                    <td className="border border-gray-300 px-2 py-1">{item.mode}</td>
                    <td className={`border border-gray-300 px-2 py-1 text-right font-black ${item.type === 'PAIEMENT' ? 'text-green-600' : 'text-red-600'}`}>
                      {item.montant > 0 ? '+' : ''}{item.montant.toLocaleString()} TND
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-2 underline">Historique des Séances :</h4>
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="border border-gray-300 px-2 py-1">Date</th>
                  <th className="border border-gray-300 px-2 py-1">Type</th>
                  <th className="border border-gray-300 px-2 py-1">Statut Présence</th>
                  <th className="border border-gray-300 px-2 py-1">État Séance</th>
                </tr>
              </thead>
              <tbody>
                {[...(contrat.historiqueSeances || [])].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((s, idx) => (
                  <tr key={idx}>
                    <td className="border border-gray-300 px-2 py-1">{s.date}</td>
                    <td className="border border-gray-300 px-2 py-1 font-bold">{s.type}</td>
                    <td className={`border border-gray-300 px-2 py-1 font-bold ${s.statutPresence === 'ABSENT' ? 'text-red-600' : s.statutPresence === 'PRESENT' ? 'text-green-600' : 'text-gray-600'}`}>
                      {s.statutPresence}
                    </td>
                    <td className="border border-gray-300 px-2 py-1 text-xs">{s.statutSeance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-100 text-center">
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Cachet et Signature de l'établissement</p>
          <div className="h-20"></div>
          <p className="text-[9px] text-gray-300">Document généré automatiquement le {new Date().toLocaleString('fr-FR')}</p>
        </div>
      </div>

      {loadingReleve ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-cyan-600" />
        </div>
      ) : (
        <div className="space-y-8 print:hidden">
          {/* Résumé Pédagogique & Financier */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Séances Conduite</p>
              <div className="flex justify-between items-end">
                <p className="text-3xl font-black text-gray-900">{contrat.nbSeancesConduite}</p>
                <p className="text-sm font-medium text-red-500 mb-1">{contrat.nbSeancesConduiteAbsent || 0} abs.</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Séances Code</p>
              <div className="flex justify-between items-end">
                <p className="text-3xl font-black text-gray-900">{contrat.nbSeancesCode}</p>
                <p className="text-sm font-medium text-red-500 mb-1">{contrat.nbSeancesCodeAbsent || 0} abs.</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Total Consommé</p>
              <p className="text-3xl font-black text-gray-900">{contrat.montantTotal?.toLocaleString()} <span className="text-sm font-normal text-gray-500">TND</span></p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Solde Actuel</p>
              <p className={`text-3xl font-black ${contrat.solde >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {Math.abs(contrat.solde || 0).toLocaleString()} <span className="text-sm font-normal">TND</span>
              </p>
              <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase">
                {contrat.solde >= 0 ? 'Avance disponible' : 'Reste à payer'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Historique des Règlements */}
            <div className="lg:col-span-1 space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 text-green-700 rounded-lg">
                  <TrendingDown className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-gray-900 uppercase text-xs tracking-widest">Historique des Règlements</h3>
              </div>
              <PaiementHistory paiements={paiements} remboursements={remboursements} />
            </div>

            {/* Historique des Séances */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-gray-900 uppercase text-xs tracking-widest">Historique des Séances (Formation)</h3>
              </div>
              <SeanceHistory historique={contrat.historiqueSeances} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
