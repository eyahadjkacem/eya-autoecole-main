import React from 'react';
import { Send, MapPin, Clock, Calendar, AlertCircle } from 'lucide-react';
import { Modal } from '../../shared/Modal';

interface RequestSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  requestDate: string;
  setRequestDate: (date: string) => void;
  requestTime: string;
  setRequestTime: (time: string) => void;
  requestLieu: string;
  setRequestLieu: (lieu: string) => void;
  requestComment: string;
  setRequestComment: (comment: string) => void;
  requestLoading: boolean;
  requestError: string;
  onSubmit: (e: React.FormEvent) => Promise<void>;
}

export const RequestSessionModal: React.FC<RequestSessionModalProps> = ({
  isOpen,
  onClose,
  requestDate,
  setRequestDate,
  requestTime,
  setRequestTime,
  requestLieu,
  setRequestLieu,
  requestComment,
  setRequestComment,
  requestLoading,
  requestError,
  onSubmit
}) => {
  const inp = "w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-600 focus:border-cyan-600 outline-none transition-all";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Demander une séance">
      <form onSubmit={onSubmit} className="space-y-4">
        {requestError && (
          <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-xs flex items-center gap-2 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {requestError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="date" required value={requestDate} onChange={e => setRequestDate(e.target.value)} className={`${inp} pl-10`} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Heure</label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select required value={requestTime} onChange={e => setRequestTime(e.target.value)} className={`${inp} pl-10 appearance-none cursor-pointer`}>
                <option value="">Choisir...</option>
                {Array.from({ length: 13 }, (_, i) => i + 8).map(h => (
                  <option key={h} value={`${String(h).padStart(2, '0')}:00`}>{h}:00</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Lieu de rendez-vous</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Ex: Devant la poste, Centre-ville..." value={requestLieu} onChange={e => setRequestLieu(e.target.value)} className={`${inp} pl-10`} />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Commentaire (Optionnel)</label>
          <textarea rows={2} placeholder="Précisez un besoin particulier..." value={requestComment} onChange={e => setRequestComment(e.target.value)} className={inp}></textarea>
        </div>

        <button 
          type="submit" 
          disabled={requestLoading}
          className="w-full bg-cyan-600 text-white py-4 rounded-2xl font-black text-sm hover:bg-cyan-700 transition shadow-lg shadow-cyan-100 disabled:opacity-50 active:scale-95 flex items-center justify-center gap-2"
        >
          {requestLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>
              <Send className="w-4 h-4" />
              ENVOYER LA DEMANDE
            </>
          )}
        </button>
      </form>
    </Modal>
  );
};
