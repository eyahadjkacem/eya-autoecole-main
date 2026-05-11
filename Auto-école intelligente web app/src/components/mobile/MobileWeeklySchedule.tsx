import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Loader2, Plus, Calendar as CalendarIcon, Clock, MapPin, Users, Car, FileText, Info, X, CheckCircle } from 'lucide-react';
import { planningService, PlanningEvent } from '../../services/planningService';
import { Modal } from '../shared/Modal';

interface MobileWeeklyScheduleProps {
  events?: PlanningEvent[];
  title?: string;
  onEventClick?: (event: PlanningEvent) => void;
  onSlotClick?: (date: string, time: string) => void;
  onCancelEvent?: (eventId: string) => void;
  fetchEvents?: (weekStart: string) => Promise<PlanningEvent[]>;
  refreshTrigger?: number;
}

function getSundayOfWeek(date: Date): Date {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DAY_NAMES_SHORT = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const MONTH_NAMES = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

export function MobileWeeklySchedule({
  events: externalEvents,
  title = "Planning",
  onEventClick,
  onSlotClick,
  onCancelEvent,
  fetchEvents,
  refreshTrigger,
}: MobileWeeklyScheduleProps) {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [events, setEvents] = useState<PlanningEvent[]>(externalEvents || []);
  const [loading, setLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<PlanningEvent | null>(null);

  const usesApi = !externalEvents;

  useEffect(() => {
    if (usesApi || fetchEvents) {
      loadEvents(currentDate);
    }
  }, [currentDate, refreshTrigger]);

  useEffect(() => {
    if (externalEvents) setEvents(externalEvents);
  }, [externalEvents]);

  const loadEvents = async (date: Date) => {
    setLoading(true);
    try {
      const fetcher = fetchEvents || ((ws: string) => planningService.getWeekPlanning(ws));
      
      // Fetch all weeks for the displayed month (usually 4 to 6 weeks)
      const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const lastDayOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      const weeksToFetch = [];
      let currentWeek = getSundayOfWeek(firstDayOfMonth);
      const endWeek = getSundayOfWeek(lastDayOfMonth);
      
      while (currentWeek <= endWeek) {
        weeksToFetch.push(formatDate(new Date(currentWeek)));
        currentWeek.setDate(currentWeek.getDate() + 7);
      }
      
      const results = await Promise.all(weeksToFetch.map(ws => fetcher(ws)));
      const allEvents = results.flat();
      
      // Filter out duplicates if any (though weekStart should be unique)
      const uniqueEvents = Array.from(new Map(allEvents.map(e => [e.id, e])).values());
      setEvents(uniqueEvents);
    } catch (err) {
      console.error('Erreur chargement planning:', err);
    } finally {
      setLoading(false);
    }
  };

  const goToPrevMonth = () => {
    const prev = new Date(currentDate);
    prev.setMonth(prev.getMonth() - 1);
    setCurrentDate(prev);
  };

  const goToNextMonth = () => {
    const next = new Date(currentDate);
    next.setMonth(next.getMonth() + 1);
    setCurrentDate(next);
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay();
    
    const days = [];
    for (let i = 0; i < firstDayIndex; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
    return days;
  };

  const days = getDaysInMonth(currentDate);
  const selectedDateStr = formatDate(selectedDate);
  const dayEvents = events.filter(e => e.date === selectedDateStr).sort((a, b) => a.startTime.localeCompare(b.startTime));

  const getEventStyle = (event: PlanningEvent) => {
    switch (event.type) {
      case 'cours_conduite': return 'border-green-500 bg-green-50/30';
      case 'cours_code': 
        if (event.estInscrit) return 'border-blue-600 bg-blue-600 text-white';
        return 'border-amber-500 bg-amber-50/30';
      case 'exam_code': return 'border-blue-500 bg-blue-50/30';
      case 'exam_conduite': return 'border-red-500 bg-red-50/30';
      default: return 'border-gray-500 bg-gray-50/30';
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'cours_conduite': return '🚗';
      case 'cours_code': return '📖';
      case 'exam_code': return '🎯';
      case 'exam_conduite': return '🎯';
      default: return '📅';
    }
  };

  const typeLabel = (type: string) => {
    switch (type) {
      case 'cours_conduite': return 'Conduite';
      case 'cours_code': return 'Code';
      case 'exam_code': return 'Examen Code';
      case 'exam_conduite': return 'Examen Conduite';
      default: return type;
    }
  };

  const handleEventClick = (event: PlanningEvent) => {
    if (onEventClick) {
      onEventClick(event);
    } else {
      setSelectedEvent(event);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 md:hidden relative rounded-xl overflow-hidden shadow-sm border border-gray-100 min-h-[500px]">
      {/* Calendar Header */}
      <div className="bg-blue-600 text-white px-4 py-5 rounded-b-[2rem] shadow-lg z-10">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <button onClick={goToPrevMonth} className="p-1.5 hover:bg-white/10 rounded-full transition">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="text-base font-bold">
              {MONTH_NAMES[currentDate.getMonth()]} {currentDate.getFullYear()}
            </div>
            <button onClick={goToNextMonth} className="p-1.5 hover:bg-white/10 rounded-full transition">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <button 
            onClick={goToToday}
            className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-3 py-1.5 rounded-full hover:bg-white/30 transition"
          >
            Aujourd'hui
          </button>
        </div>

        {/* Days of week names */}
        <div className="grid grid-cols-7 gap-1 mb-2 text-center text-blue-200 text-[10px] font-black uppercase tracking-tighter">
          {DAY_NAMES_SHORT.map(day => <div key={day}>{day}</div>)}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-y-2 gap-x-1 text-center">
          {days.map((date, idx) => {
            if (!date) return <div key={`empty-${idx}`} />;
            const isSelected = formatDate(date) === selectedDateStr;
            const isToday = formatDate(date) === formatDate(new Date());
            const hasEvents = events.some(e => e.date === formatDate(date));

            return (
              <div key={date.toISOString()} className="flex justify-center relative py-1">
                <button
                  onClick={() => setSelectedDate(date)}
                  className={`w-8 h-8 flex items-center justify-center rounded-full text-xs transition-all ${
                    isSelected 
                      ? 'bg-white text-blue-600 font-black shadow-xl scale-110' 
                      : isToday 
                        ? 'text-white border-2 border-white/40 font-black' 
                        : 'text-white/90 font-medium'
                  }`}
                >
                  {date.getDate()}
                </button>
                {hasEvents && !isSelected && (
                  <span className="absolute bottom-0 w-1 h-1 bg-white rounded-full animate-pulse"></span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Events List */}
      <div className="flex-1 overflow-y-auto px-4 py-6 z-0 bg-gray-50 pb-24">
        <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] mb-5 flex justify-between items-center border-b pb-2">
          <span>{selectedDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded-md text-[10px]">{dayEvents.length} séances</span>
        </h3>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin mb-2" />
            <p className="text-xs font-bold uppercase tracking-widest">Mise à jour...</p>
          </div>
        ) : dayEvents.length > 0 ? (
          <div className="space-y-4">
            {dayEvents.map(event => (
              <div 
                key={event.id}
                onClick={() => handleEventClick(event)}
                className={`bg-white rounded-2xl p-4 shadow-sm border-l-4 transition-transform active:scale-[0.98] ${getEventStyle(event)} relative cursor-pointer`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className={`font-bold text-base leading-tight ${event.estInscrit ? 'text-white' : 'text-gray-900'}`}>
                      {event.title}
                    </h4>
                    <p className={`text-[10px] font-bold uppercase tracking-wider mt-1 ${event.estInscrit ? 'text-blue-100' : 'text-gray-400'}`}>
                      {typeLabel(event.type)}
                    </p>
                    {event.subtitle && (
                      <p className={`text-[10px] italic mt-1 ${event.estInscrit ? 'text-blue-50' : 'text-gray-500'}`}>
                        👤 {event.subtitle}
                      </p>
                    )}
                  </div>
                  <span className="text-2xl">{getEventIcon(event.type)}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-y-2">
                  <div className={`flex items-center text-xs font-bold ${event.estInscrit ? 'text-white' : 'text-gray-600'}`}>
                    <Clock className={`w-3.5 h-3.5 mr-2 ${event.estInscrit ? 'text-blue-200' : 'text-blue-500'}`} />
                    {event.startTime} - {event.endTime}
                  </div>
                  {event.instructor && (
                    <div className={`flex items-center text-xs font-bold ${event.estInscrit ? 'text-white' : 'text-gray-600'} truncate`}>
                      <Users className={`w-3.5 h-3.5 mr-2 ${event.estInscrit ? 'text-blue-200' : 'text-blue-500'}`} />
                      {event.instructor}
                    </div>
                  )}
                  {event.vehicle && (
                    <div className={`flex items-center text-xs font-bold ${event.estInscrit ? 'text-white' : 'text-gray-600'} truncate`}>
                      <Car className={`w-3.5 h-3.5 mr-2 ${event.estInscrit ? 'text-blue-200' : 'text-blue-500'}`} />
                      {event.vehicle}
                    </div>
                  )}
                  {event.location && (
                    <div className={`flex items-center text-xs font-bold ${event.estInscrit ? 'text-white' : 'text-gray-600'} truncate`}>
                      <MapPin className={`w-3.5 h-3.5 mr-2 ${event.estInscrit ? 'text-blue-200' : 'text-blue-500'}`} />
                      {event.location}
                    </div>
                  )}
                </div>

                {event.estInscrit && (
                  <div className="mt-3 pt-3 border-t border-white/20 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase tracking-widest text-white/80">Déjà inscrit</span>
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <CalendarIcon className="w-10 h-10 text-gray-300" />
            </div>
            <p className="text-gray-500 font-bold">Rien de prévu</p>
            <p className="text-gray-400 text-xs mt-1">Vous n'avez aucun événement pour ce jour.</p>
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      {onSlotClick && (
        <button 
          onClick={() => onSlotClick(selectedDateStr, '08:00:00')}
          className="fixed bottom-24 right-6 w-14 h-14 bg-blue-900 text-white rounded-full flex items-center justify-center shadow-[0_8px_30px_rgb(0,0,0,0.2)] active:scale-90 transition-all z-20"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center">
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setSelectedEvent(null)} />
          <div className="relative bg-white w-full max-w-sm rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-8 sm:hidden" />
            
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider mb-2 bg-blue-50 text-blue-600`}>
                  {typeLabel(selectedEvent.type)}
                </span>
                <h3 className="text-2xl font-black text-gray-900 leading-tight">{selectedEvent.title}</h3>
                {selectedEvent.subtitle && (
                  <p className="text-sm text-gray-500 mt-1 italic">👤 {selectedEvent.subtitle}</p>
                )}
              </div>
              <button 
                onClick={() => setSelectedEvent(null)}
                className="p-2 bg-gray-100 rounded-full text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-2xl">
                <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-blue-600">
                  <CalendarIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Date</p>
                  <p className="font-bold text-gray-900">{new Date(selectedEvent.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-2xl">
                <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-blue-600">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Horaire</p>
                  <p className="font-bold text-gray-900">{selectedEvent.startTime} — {selectedEvent.endTime}</p>
                </div>
              </div>

              {selectedEvent.instructor && (
                <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-2xl">
                  <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-blue-600">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">{selectedEvent.type.includes('code') ? 'Formateur' : 'Moniteur'}</p>
                    <p className="font-bold text-gray-900">{selectedEvent.instructor}</p>
                  </div>
                </div>
              )}

              {selectedEvent.vehicle && (
                <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-2xl">
                  <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-blue-600">
                    <Car className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Véhicule</p>
                    <p className="font-bold text-gray-900">{selectedEvent.vehicle}</p>
                  </div>
                </div>
              )}

              {selectedEvent.location && (
                <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-2xl">
                  <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-blue-600">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Lieu</p>
                    <p className="font-bold text-gray-900">{selectedEvent.location}</p>
                  </div>
                </div>
              )}

              {selectedEvent.remarques && (
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                  <div className="flex items-center gap-2 mb-2 text-amber-700">
                    <Info className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-wider">Remarques</span>
                  </div>
                  <p className="text-sm text-gray-700 italic leading-relaxed">"{selectedEvent.remarques}"</p>
                </div>
              )}

              {selectedEvent.type === 'cours_code' && (
                <div className="flex items-center justify-between p-4 border-t-2 border-dashed border-gray-100 pt-6">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Inscriptions</span>
                    <span className="text-lg font-black text-gray-900">{selectedEvent.nbInscrits || 0} / {selectedEvent.capaciteMax || 10}</span>
                  </div>
                  <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-600 rounded-full" 
                      style={{ width: `${Math.min(((selectedEvent.nbInscrits || 0) / (selectedEvent.capaciteMax || 10)) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3">
              {onCancelEvent && selectedEvent.type === 'cours_code' && selectedEvent.statut !== 'TERMINEE' && new Date(`${selectedEvent.date}T${selectedEvent.startTime}`) > new Date() && (
                <button
                  onClick={() => {
                    if (confirm('Voulez-vous vraiment annuler cette séance ?')) {
                      onCancelEvent(selectedEvent.id);
                      setSelectedEvent(null);
                    }
                  }}
                  className="w-full py-4 bg-red-50 text-red-600 rounded-2xl hover:bg-red-100 transition font-black text-sm border border-red-100"
                >
                  ANNULER LA SÉANCE
                </button>
              )}
              <button
                onClick={() => setSelectedEvent(null)}
                className="w-full py-4 bg-gray-900 text-white rounded-2xl hover:bg-black transition font-black text-sm uppercase tracking-widest"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
