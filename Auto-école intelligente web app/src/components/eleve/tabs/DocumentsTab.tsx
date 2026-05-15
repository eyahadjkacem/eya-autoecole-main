import React from 'react';
import { Upload, Download, CheckCircle, XCircle, RefreshCw, Eye, Plus } from 'lucide-react';
import { DocumentResponse } from '../../../services/documentService';

interface DocumentsTabProps {
  documents: DocumentResponse[];
  docUploading: string | null;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>, type: string) => Promise<void>;
  handleDownload: (id: number, filename: string) => Promise<void>;
  validatedDocsCount: number;
  totalRequired: number;
  progressPercent: number;
}

const documentTypes = [
  { id: 'CIN', label: 'Carte d\'identité' },
  { id: 'PHOTO', label: 'Photo d\'identité' },
  { id: 'CERTIFICAT_MEDICAL', label: 'Certificat Médical' },
  { id: 'PERMIS_B', label: 'Permis B (si déjà obtenu)' }
];

export const DocumentsTab: React.FC<DocumentsTabProps> = ({
  documents,
  docUploading,
  handleFileUpload,
  handleDownload,
  validatedDocsCount,
  totalRequired,
  progressPercent
}) => {
  return (
    <div className="animate-in fade-in duration-500 space-y-8">
      {/* Progress Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-gray-900">Progression du Dossier</h3>
            <p className="text-sm text-gray-500">{validatedDocsCount} sur {totalRequired} documents validés</p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black text-cyan-600">{Math.round(progressPercent)}%</span>
          </div>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-cyan-600 rounded-full transition-all duration-1000 ease-out shadow-sm shadow-cyan-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {documentTypes.map(type => {
          const doc = documents.find(d => d.type === type.id);
          const isUploading = docUploading === type.id;

          return (
            <div key={type.id} className={`group relative bg-white rounded-2xl border-2 border-dashed p-6 transition-all duration-300 flex flex-col items-center text-center ${doc?.statut === 'VALIDATED' ? 'border-green-200 bg-green-50/30' : 'border-gray-100 hover:border-cyan-400'}`}>
              
              {isUploading && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] rounded-2xl z-10 flex flex-col items-center justify-center">
                  <RefreshCw className="w-8 h-8 text-cyan-600 animate-spin mb-2" />
                  <span className="text-[10px] font-bold text-cyan-600 uppercase tracking-widest">Envoi en cours...</span>
                </div>
              )}

              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${doc?.statut === 'VALIDATED' ? 'bg-green-100 text-green-600' : 'bg-gray-50 text-gray-400'}`}>
                {doc?.statut === 'VALIDATED' ? <CheckCircle className="w-8 h-8" /> : <Upload className="w-8 h-8" />}
              </div>

              <h4 className="font-bold text-gray-900 mb-1">{type.label}</h4>
              
              {doc ? (
                <>
                  <div className={`text-[10px] font-black uppercase tracking-widest mb-4 px-2 py-1 rounded ${doc.statut === 'VALIDATED' ? 'bg-green-100 text-green-700' : doc.statut === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {doc.statut === 'VALIDATED' ? 'Validé' : doc.statut === 'REJECTED' ? 'Refusé' : 'En attente'}
                  </div>
                  
                  {doc.statut === 'REJECTED' && (
                    <p className="text-[10px] text-red-500 font-bold mb-4 bg-red-50 p-2 rounded-lg italic">
                      Motif: {doc.commentaireRefus}
                    </p>
                  )}

                  <div className="flex gap-2 w-full mt-auto">
                    <button 
                      onClick={() => handleDownload(doc.id, doc.nomDoc)}
                      className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-xl transition text-xs font-bold"
                    >
                      <Download className="w-4 h-4" /> Voir
                    </button>
                    {doc.statut !== 'VALIDATED' && (
                      <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white py-2 rounded-xl transition text-xs font-bold shadow-md shadow-cyan-100">
                        <RefreshCw className="w-4 h-4" /> Maj
                        <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, type.id)} accept=".pdf,.jpg,.jpeg,.png" />
                      </label>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <p className="text-xs text-gray-400 mb-6 px-4 leading-relaxed">PDF, JPG ou PNG acceptés (Max 5Mo)</p>
                  <label className="w-full cursor-pointer flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white py-3 rounded-xl transition-all font-bold text-sm shadow-lg shadow-cyan-100 active:scale-95 mt-auto">
                    <Plus className="w-5 h-5" />
                    <span>Sélectionner</span>
                    <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, type.id)} accept=".pdf,.jpg,.jpeg,.png" />
                  </label>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
