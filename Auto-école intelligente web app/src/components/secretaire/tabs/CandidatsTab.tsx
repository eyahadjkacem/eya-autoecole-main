import React from 'react';
import { UserCheck, User, CreditCard, Phone, Mail, Calendar, MapPin, Shield, Lock, Award, Users, ChevronDown, DollarSign, UserPlus, RefreshCw, CheckCircle, Eye, Download, XCircle, Trash2, Upload, Clock } from 'lucide-react';
import { PermisDTO } from '../../../services/permisService';
import { EmployeDTO } from '../../../services/employeService';
import { EleveDTO } from '../../../services/eleveService';
import { DocumentResponse } from '../../../services/documentService';

interface CandidatsTabProps {
  inscForm: any;
  setInscForm: (form: any) => void;
  inscLoading: boolean;
  handleInscription: (e: React.FormEvent) => void;
  permisList: PermisDTO[];
  moniteurs: EmployeDTO[];
  formateurs: EmployeDTO[];
  eleves: EleveDTO[];
  selectedEleveIdForDocs: string;
  setSelectedEleveIdForDocs: (id: string) => void;
  eleveDocuments: DocumentResponse[];
  docUploading: boolean;
  fetchDocuments: (id: number) => void;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>, type: string) => void;
  handleViewDoc: (id: number) => void;
  handleDownload: (id: number, filename: string) => void;
  handleValiderDoc: (id: number) => void;
  handleDeleteDocument: (id: number) => void;
  setSelectedDocToReject: (id: number) => void;
  setShowRejectModal: (show: boolean) => void;
}

export function CandidatsTab({
  inscForm, setInscForm, inscLoading, handleInscription,
  permisList, moniteurs, formateurs, eleves,
  selectedEleveIdForDocs, setSelectedEleveIdForDocs,
  eleveDocuments, docUploading, fetchDocuments,
  handleFileUpload, handleViewDoc, handleDownload,
  handleValiderDoc, handleDeleteDocument,
  setSelectedDocToReject, setShowRejectModal
}: CandidatsTabProps) {
  const inp = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 transition-all duration-300 outline-none text-gray-700 placeholder-gray-400 shadow-sm";

  return (
    <div className="max-w-6xl mx-auto animate-fadeIn">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-purple-100 rounded-2xl text-purple-600">
          <UserCheck className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-3xl font-black text-gray-900">Nouvelle Inscription</h2>
          <p className="text-gray-500">Enregistrez un nouveau candidat dans le système</p>
        </div>
      </div>

      <div className="flex bg-gray-100 p-1 rounded-2xl mb-8 max-w-md mx-auto shadow-inner">
        <button 
          type="button"
          onClick={() => setInscForm((p: any) => ({ ...p, dejaInscrit: false }))}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${!inscForm.dejaInscrit ? 'bg-white shadow-md text-purple-600 scale-[1.02]' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <div className="flex items-center justify-center gap-2">
            <UserPlus className="w-4 h-4" />
            Nouvel Élève
          </div>
        </button>
        <button 
          type="button"
          onClick={() => setInscForm((p: any) => ({ ...p, dejaInscrit: true }))}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${inscForm.dejaInscrit ? 'bg-white shadow-md text-purple-600 scale-[1.02]' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <div className="flex items-center justify-center gap-2">
            <Clock className="w-4 h-4" />
            Déjà Inscrit (Historique)
          </div>
        </button>
      </div>

      <form onSubmit={handleInscription} className="space-y-6">
        {/* Section 1: État Civil */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md">
          <div className="px-8 py-4 bg-gray-50/50 border-b border-gray-100 flex items-center gap-2">
            <User className="w-4 h-4 text-purple-600" />
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Informations Personnelles</h3>
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Prénom *</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <User className="w-4 h-4" />
                </div>
                <input type="text" required value={inscForm.prenom} onChange={e => setInscForm((p: any) => ({ ...p, prenom: e.target.value }))} className={`${inp} pl-11`} placeholder="Prénom" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Nom *</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <User className="w-4 h-4" />
                </div>
                <input type="text" required value={inscForm.nom} onChange={e => setInscForm((p: any) => ({ ...p, nom: e.target.value }))} className={`${inp} pl-11`} placeholder="Nom" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">CIN *</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <CreditCard className="w-4 h-4" />
                </div>
                <input type="text" required value={inscForm.cin} onChange={e => setInscForm((p: any) => ({ ...p, cin: e.target.value }))} className={`${inp} pl-11`} placeholder="8 chiffres" maxLength={8} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Téléphone</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <Phone className="w-4 h-4" />
                </div>
                <input type="tel" value={inscForm.telephone} onChange={e => setInscForm((p: any) => ({ ...p, telephone: e.target.value }))} className={`${inp} pl-11`} placeholder="8 chiffres" maxLength={8} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Email</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <input type="email" value={inscForm.email} onChange={e => setInscForm((p: any) => ({ ...p, email: e.target.value }))} className={`${inp} pl-11`} placeholder="exemple@mail.com" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Date de Naissance</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <Calendar className="w-4 h-4" />
                </div>
                <input type="date" value={inscForm.dateNaissance} onChange={e => setInscForm((p: any) => ({ ...p, dateNaissance: e.target.value }))} className={`${inp} pl-11`} />
              </div>
            </div>
            <div className="space-y-2 md:col-span-3">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Adresse</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <MapPin className="w-4 h-4" />
                </div>
                <input type="text" value={inscForm.adresse} onChange={e => setInscForm((p: any) => ({ ...p, adresse: e.target.value }))} className={`${inp} pl-11`} placeholder="Adresse" />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Formation */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md">
          <div className="px-8 py-4 bg-gray-50/50 border-b border-gray-100 flex items-center gap-2">
            <Shield className="w-4 h-4 text-purple-600" />
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Paramètres de Formation</h3>
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Identifiant (Login) *</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <User className="w-4 h-4" />
                </div>
                <input type="text" required value={inscForm.login} onChange={e => setInscForm((p: any) => ({ ...p, login: e.target.value }))} className={`${inp} pl-11`} placeholder="amira.benali" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Mot de passe *</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <Lock className="w-4 h-4" />
                </div>
                <input type="password" required value={inscForm.motDePasse} onChange={e => setInscForm((p: any) => ({ ...p, motDePasse: e.target.value }))} className={`${inp} pl-11`} placeholder="••••••••" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Type de Permis *</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <Award className="w-4 h-4" />
                </div>
                <select required value={inscForm.permisId} onChange={e => setInscForm((p: any) => ({ ...p, permisId: e.target.value, moniteurId: '' }))} className={`${inp} pl-11 appearance-none`}>
                  <option value="">Choisir...</option>
                  {permisList.map(p => <option key={p.id} value={p.id}>{p.code} - {p.libelle}</option>)}
                </select>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Moniteur Conduite *</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <Users className="w-4 h-4" />
                </div>
                <select required value={inscForm.moniteurId} onChange={e => setInscForm((p: any) => ({ ...p, moniteurId: e.target.value }))} className={`${inp} pl-11 appearance-none`} disabled={!inscForm.permisId}>
                  <option value="">{!inscForm.permisId ? "Sélectionnez un permis" : "Choisir..."}</option>
                  {(() => {
                    const selectedP = permisList.find(p => String(p.id) === String(inscForm.permisId));
                    if (!selectedP) return [];
                    return moniteurs.filter(m => m.actif !== false && m.specialites?.includes(selectedP.libelle));
                  })().map(m => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
                </select>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          {(() => {
            const selectedP = permisList.find(p => String(p.id) === String(inscForm.permisId));
            const isHeavy = selectedP && selectedP.code && ['C', 'C+E', 'D', 'D+E', 'B+E'].includes(selectedP.code.toUpperCase());
            if (!isHeavy) return null;
            return (
              <div className="mx-8 mb-8 p-6 bg-amber-50 rounded-2xl border border-amber-100 animate-in slide-in-from-top-2 duration-300">
                <h4 className="text-sm font-bold text-amber-800 mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Vérification Préalable (Permis B)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-amber-800 uppercase ml-1">Date d'obtention *</label>
                    <input type="date" value={inscForm.dateObtentionPermisB} onChange={e => setInscForm((p: any) => ({ ...p, dateObtentionPermisB: e.target.value }))} required
                      className="w-full px-4 py-2 bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-amber-800 uppercase ml-1">Numéro du Permis B</label>
                    <input type="text" value={inscForm.numeroPermisB} onChange={e => setInscForm((p: any) => ({ ...p, numeroPermisB: e.target.value }))}
                      className="w-full px-4 py-2 bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none transition-all" placeholder="N° Permis" />
                  </div>
                </div>
                <p className="text-sm text-amber-600 mt-4 font-medium italic">Le candidat doit obligatoirement détenir le permis B depuis au moins 2 ans.</p>
              </div>
            );
          })()}

          <div className="px-8 pb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Formateur Code</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <Users className="w-4 h-4" />
                </div>
                <select value={inscForm.formateurCodeId} onChange={e => setInscForm((p: any) => ({ ...p, formateurCodeId: e.target.value }))} className={`${inp} pl-11 appearance-none`}>
                  <option value="">(Optionnel)</option>
                  {formateurs.filter(f => f.actif !== false).map(f => <option key={f.id} value={f.id}>{f.prenom} {f.nom}</option>)}
                </select>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION HISTORIQUE */}
        {inscForm.dejaInscrit && (
          <div className="bg-white rounded-3xl shadow-sm border border-indigo-100 overflow-hidden transition-all hover:shadow-md animate-in slide-in-from-top-4 duration-500">
            <div className="px-8 py-5 bg-indigo-50/50 border-b border-indigo-100 flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Clock className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Historique de Formation</h3>
                <p className="text-indigo-600/60 text-[10px] font-bold uppercase tracking-tighter">Données antérieures au logiciel</p>
              </div>
            </div>
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Date d'inscription réelle</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-600 transition-colors">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <input type="date" value={inscForm.dateInscriptionReelle} onChange={e => setInscForm((p: any) => ({ ...p, dateInscriptionReelle: e.target.value }))}
                    className={`${inp} pl-11`} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Date début contrat</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-600 transition-colors">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <input type="date" value={inscForm.dateDebutContrat} onChange={e => setInscForm((p: any) => ({ ...p, dateDebutContrat: e.target.value }))}
                    className={`${inp} pl-11`} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Solde Initial (TND)</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-600 transition-colors">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <input type="number" value={inscForm.soldeInitial} onChange={e => setInscForm((p: any) => ({ ...p, soldeInitial: e.target.value }))}
                    className={`${inp} pl-11`} placeholder="0" />
                </div>
                <p className="text-[10px] text-gray-400 font-medium italic">Négatif = Dette | Positif = Crédit</p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Statut Actuel</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-600 transition-colors">
                    <Shield className="w-4 h-4" />
                  </div>
                  <select value={inscForm.statutInitial} onChange={e => setInscForm((p: any) => ({ ...p, statutInitial: e.target.value }))}
                    className={`${inp} pl-11 appearance-none`}>
                    <option value="EN_FORMATION">En formation</option>
                    <option value="CODE_REUSSI">Code Réussi</option>
                    <option value="CIRCULATION_REUSSIE">Circulation Réussie</option>
                    <option value="PARK_REUSSI">Park Réussi</option>
                    <option value="PERMIS_OBTENU">Permis Obtenu</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Section 3: Finance */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md">
          <div className="px-8 py-4 bg-gray-50/50 border-b border-gray-100 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-purple-600" />
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Conditions Financières</h3>
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Tarif Conduite (TND)</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <DollarSign className="w-4 h-4" />
                </div>
                <input type="number" step="0.001" value={inscForm.tarifConduite} onChange={e => setInscForm((p: any) => ({ ...p, tarifConduite: e.target.value }))} className={`${inp} pl-11`} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Tarif Code (TND)</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                  <DollarSign className="w-4 h-4" />
                </div>
                <input type="number" step="0.001" value={inscForm.tarifCode} onChange={e => setInscForm((p: any) => ({ ...p, tarifCode: e.target.value }))} className={`${inp} pl-11`} />
              </div>
            </div>
            {!inscForm.dejaInscrit && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Montant Avancé (TND)</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-purple-600 transition-colors">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <input type="number" value={inscForm.avance} onChange={e => setInscForm((p: any) => ({ ...p, avance: e.target.value }))} className={`${inp} pl-11`} placeholder="0" />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button type="submit" disabled={inscLoading} className="group relative flex items-center gap-3 bg-purple-600 text-white px-10 py-4 rounded-2xl hover:bg-purple-700 transition-all duration-300 font-bold shadow-lg shadow-purple-200 disabled:opacity-50">
            {inscLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              inscForm.dejaInscrit ? <Clock className="w-5 h-5 group-hover:scale-110 transition-transform" /> : <UserPlus className="w-5 h-5 group-hover:scale-110 transition-transform" />
            )}
            {inscLoading ? 'Inscription en cours...' : (inscForm.dejaInscrit ? 'Enregistrer l\'Historique' : 'Inscrire le Candidat')}
          </button>
        </div>
      </form>

      {/* GESTION DES DOCUMENTS */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Gestion des Documents</h2>
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Sélectionner Élève</label>
            <select 
              className={inp} 
              value={selectedEleveIdForDocs} 
              onChange={(e) => {
                setSelectedEleveIdForDocs(e.target.value);
                if (e.target.value) fetchDocuments(Number(e.target.value));
              }}
            >
              <option value="">Choisir un élève...</option>
              {eleves.map(el => <option key={el.id} value={el.id}>{el.prenom} {el.nom}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { id: 'CIN', label: 'CIN' },
              { id: 'PHOTO', label: 'Photo d\'identité' },
              { id: 'CERTIFICAT_MEDICAL', label: 'Certificat Médical' },
              { id: 'PERMIS_B', label: 'Permis B' }
            ].map(docType => {
              const existingDoc = eleveDocuments.find(d => d.type === docType.id);
              
              return (
                <div key={docType.id} className={`relative border-2 border-dashed rounded-2xl p-6 transition-all duration-300 text-center ${existingDoc ? 'border-green-200 bg-green-50/30' : 'border-gray-200 hover:border-purple-400 bg-white'}`}>
                  {docUploading ? (
                    <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] flex items-center justify-center z-10 rounded-2xl">
                      <RefreshCw className="w-6 h-6 text-purple-600 animate-spin" />
                    </div>
                  ) : null}

                  {existingDoc ? (
                    <div className="space-y-3">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                        <CheckCircle className="w-6 h-6" />
                      </div>
                      <p className="font-bold text-gray-900">{docType.label}</p>
                      <p className="text-xs text-gray-500 truncate px-2" title={existingDoc.nomDoc}>{existingDoc.nomDoc}</p>
                       
                       {existingDoc.statut === 'REJECTED' && (
                         <p className="text-[10px] text-red-500 font-bold bg-red-50 px-2 py-1 rounded mt-1">
                           Refusé : {existingDoc.commentaireRefus}
                         </p>
                       )}

                       <div className="flex items-center justify-center gap-1 pt-2">
                         <button 
                           type="button"
                           onClick={() => handleViewDoc(existingDoc.id)}
                           className="p-1.5 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                           title="Voir le document"
                         >
                           <Eye className="w-4 h-4" />
                         </button>

                         <button 
                           type="button"
                           onClick={() => handleDownload(existingDoc.id, existingDoc.nomDoc)}
                           className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                           title="Télécharger"
                         >
                           <Download className="w-4 h-4" />
                         </button>
                         
                         {existingDoc.statut !== 'VALIDATED' && (
                           <button 
                             type="button"
                             onClick={() => handleValiderDoc(existingDoc.id)}
                             className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                             title="Valider"
                           >
                             <CheckCircle className="w-4 h-4" />
                           </button>
                         )}

                         {existingDoc.statut !== 'REJECTED' && (
                           <button 
                             type="button"
                             onClick={() => {
                               setSelectedDocToReject(existingDoc.id);
                               setShowRejectModal(true);
                             }}
                             className="p-1.5 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                             title="Refuser"
                           >
                             <XCircle className="w-4 h-4" />
                           </button>
                         )}

                         <button 
                           type="button"
                           onClick={() => handleDeleteDocument(existingDoc.id)}
                           className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                           title="Supprimer"
                         >
                           <Trash2 className="w-4 h-4" />
                         </button>
                       </div>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="font-bold text-gray-900 mb-1">{docType.label}</p>
                      <p className="text-xs text-gray-500 mb-4">PDF, JPG, PNG (Max 5MB)</p>
                      <label className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${!selectedEleveIdForDocs ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-purple-100 text-purple-600 hover:bg-purple-200'}`}>
                        <span>Parcourir</span>
                        <input 
                          type="file" 
                          className="hidden" 
                          accept=".pdf,.jpg,.jpeg,.png" 
                          disabled={!selectedEleveIdForDocs || docUploading}
                          onChange={(e) => handleFileUpload(e, docType.id)}
                        />
                      </label>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
