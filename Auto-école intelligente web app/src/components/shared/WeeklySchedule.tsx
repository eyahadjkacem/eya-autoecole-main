import { useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { planningService, PlanningEvent } from '../../services/planningService';

interface WeeklyScheduleProps {
  events?: PlanningEvent[];
  title?: string;
  viewMode?: 'standard' | 'stories';
  currentWeek?: string;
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

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

function formatWeekRange(sunday: Date): string {
  const saturday = new Date(sunday);
  saturday.setDate(saturday.getDate() + 6);
  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
  return `${sunday.toLocaleDateString('fr-FR', opts)} — ${saturday.toLocaleDateString('fr-FR', opts)}, ${sunday.getFullYear()}`;
}

const DAY_NAMES = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export function WeeklySchedule({
  events: externalEvents,
  title = "Mon planning",
  viewMode = 'standard',
  currentWeek,
  onEventClick,
  onSlotClick,
  onCancelEvent,
  fetchEvents,
  refreshTrigger,
}: WeeklyScheduleProps) {
  const [weekStart, setWeekStart] = useState<Date>(() => getSundayOfWeek(new Date()));
  const [events, setEvents] = useState<PlanningEvent[]>(externalEvents || []);
  const [loading, setLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<PlanningEvent | null>(null);
  const [expandedCell, setExpandedCell] = useState<string | null>(null);

  // Close expanded cell when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setExpandedCell(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const usesApi = !externalEvents;

  useEffect(() => {
    if (usesApi || fetchEvents) {
      loadEvents();
    }
  }, [weekStart, refreshTrigger]);

  useEffect(() => {
    if (externalEvents) setEvents(externalEvents);
  }, [externalEvents]);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const fetcher = fetchEvents || ((ws: string) => planningService.getWeekPlanning(ws));
      const data = await fetcher(formatDate(weekStart));
      setEvents(data);
    } catch (err) {
      console.error('Erreur chargement planning:', err);
    } finally {
      setLoading(false);
    }
  };

  const goToPreviousWeek = () => {
    const prev = new Date(weekStart);
    prev.setDate(prev.getDate() - 7);
    setWeekStart(prev);
  };

  const goToNextWeek = () => {
    const next = new Date(weekStart);
    next.setDate(next.getDate() + 7);
    setWeekStart(next);
  };

  const goToToday = () => {
    setWeekStart(getSundayOfWeek(new Date()));
  };

  // Build days array from weekStart
  const days = DAY_NAMES.map((name, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    const isToday = formatDate(d) === formatDate(new Date());
    return { name, date: formatShortDate(d), isoDate: formatDate(d), isToday };
  });

  const weekLabel = currentWeek || formatWeekRange(weekStart);

  // Only show hours 7-20 to avoid wasting space on empty overnight slots
  const START_HOUR = 7;
  const END_HOUR = 20;
  const timeSlots = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => {
    const h = START_HOUR + i;
    return { label: `${h.toString().padStart(2, '0')}:00`, hour24: h };
  });

  const getEventStyle = (event: PlanningEvent) => {
    switch (event.type) {
      case 'cours_conduite': return 'bg-green-100 border-l-4 border-green-500 text-green-900';
      case 'cours_code':
        if (event.estInscrit) return 'bg-blue-600 border-l-4 border-blue-800 text-white shadow-inner';
        return 'bg-amber-100 border-l-4 border-amber-500 text-amber-900';
      case 'exam_code': return 'bg-blue-100 border-l-4 border-blue-500 text-blue-900';
      case 'exam_conduite': return 'bg-red-100 border-l-4 border-red-500 text-red-900';
      default: return 'bg-gray-100 border-l-4 border-gray-500 text-gray-900';
    }
  };

  const getEventPosition = (event: PlanningEvent) => {
    const [startH, startM] = event.startTime.split(':').map(Number);
    const [endH, endM] = event.endTime.split(':').map(Number);
    const durationMin = (endH * 60 + endM) - (startH * 60 + startM);
    const topOffset = startM;
    return { top: (topOffset / 60) * 60, height: Math.max((durationMin / 60) * 60, 30) };
  };

  const getEventsForDayAndHour = (isoDate: string, hour: number) => {
    return events.filter(e => {
      const [h] = e.startTime.split(':').map(Number);
      return e.date === isoDate && h === hour;
    });
  };

  const handleEventClick = (event: PlanningEvent) => {
    if (onEventClick) {
      onEventClick(event);
    } else {
      setSelectedEvent(event);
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

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={goToPreviousWeek} className="p-2 rounded-lg hover:bg-gray-100 transition">
              <ChevronLeft className="w-5 h-5 text-gray-700" />
            </button>
            <button onClick={goToToday} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm font-medium">
              Aujourd'hui
            </button>
            <button onClick={goToNextWeek} className="p-2 rounded-lg hover:bg-gray-100 transition">
              <ChevronRight className="w-5 h-5 text-gray-700" />
            </button>
          </div>

          <div className="text-center">
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
            <div className="text-sm text-gray-500 font-medium">{formatWeekRange(weekStart)}</div>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-green-400"></span> Conduite</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-400"></span> Code</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-400"></span> Exam Code</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-400"></span> Exam Conduite</span>
          </div>
        </div>
      </div>

      {/* Loading overlay */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-3 text-gray-600">Chargement du planning...</span>
        </div>
      )}

      {/* Week grid */}
      {!loading && (
        <div className="overflow-auto" style={{ maxHeight: '700px' }}>
          <div className="min-w-[1100px]">
            {/* Day headers */}
            <div className="grid grid-cols-8 border-b border-gray-200 bg-gray-50 sticky top-0 z-20">
              <div className="p-3 border-r border-gray-200"></div>
              {days.map((day) => (
                <div key={day.name} className={`p-3 text-center border-r border-gray-200 last:border-r-0 ${day.isToday ? 'bg-blue-50' : ''}`}>
                  <div className={`font-semibold text-sm ${day.isToday ? 'text-blue-700' : 'text-gray-900'}`}>{day.name}</div>
                  <div className={`text-xs mt-1 ${day.isToday ? 'text-blue-500 font-medium' : 'text-gray-500'}`}>{day.date}</div>
                </div>
              ))}
            </div>

            {/* Time grid */}
            <div className="relative">
              {timeSlots.map((slot) => (
                <div key={slot.label} className="grid grid-cols-8 border-b border-gray-100" style={{ height: '60px' }}>
                  <div className="p-2 border-r border-gray-200 bg-gray-50 text-xs text-gray-500 text-right pr-3 font-medium">
                    {slot.label}
                  </div>
                  {days.map((day) => {
                    const dayEvents = getEventsForDayAndHour(day.isoDate, slot.hour24);
                    const canClick = onSlotClick && dayEvents.length === 0;
                    return (
                      <div key={`${day.name}-${slot.label}`}
                        className={`relative border-r border-gray-100 last:border-r-0 ${day.isToday ? 'bg-blue-50/30' : ''} ${canClick ? 'cursor-pointer hover:bg-cyan-50 transition' : ''}`}
                        onClick={() => { if (canClick) onSlotClick(day.isoDate, slot.label.replace(':00', ':00')); }}>
                        {viewMode === 'stories' ? (
                          dayEvents.length > 0 && (
                            <div className="absolute inset-0 flex items-center justify-center cursor-pointer p-1" onClick={(e) => { e.stopPropagation(); setExpandedCell(expandedCell === `${day.isoDate}-${slot.hour24}` ? null : `${day.isoDate}-${slot.hour24}`); }}>
                              {expandedCell === `${day.isoDate}-${slot.hour24}` ? (
                                <div className="absolute top-0 left-0 right-0 z-50 bg-white shadow-2xl rounded-xl border border-blue-100 p-2 flex flex-col gap-2 min-w-[220px]" onClick={e => e.stopPropagation()}>
                                  <div className="flex justify-between items-center mb-1 border-b pb-2">
                                     <span className="text-xs font-bold text-gray-700">{day.name} {slot.label}</span>
                                     <button onClick={() => setExpandedCell(null)} className="text-gray-400 hover:text-gray-600">✕</button>
                                  </div>
                                  {dayEvents.map(event => (
                                    <div key={event.id} onClick={(e) => { e.stopPropagation(); handleEventClick(event); setExpandedCell(null); }} className={`p-2.5 rounded-lg border-l-4 cursor-pointer hover:shadow-md transition shadow-sm bg-gray-50 ${getEventStyle(event).replace('bg-', 'border-').split(' ')[1]}`}>
                                       <div className="text-[11px] font-bold text-gray-900">{event.title}</div>
                                       <div className="text-[10px] font-medium text-gray-600 mt-1">{event.startTime} - {event.endTime}</div>
                                       {event.instructor && <div className="text-[10px] text-gray-500 mt-0.5">{event.instructor}</div>}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="flex items-center justify-center bg-white px-2.5 py-1.5 rounded-full border border-gray-200 hover:border-blue-400 hover:shadow-md transition shadow-sm">
                                  <div className="flex -space-x-1.5">
                                    {dayEvents.slice(0, 3).map((e, i) => (
                                      <div key={e.id} className={`w-6 h-6 rounded-full ring-2 ring-white flex items-center justify-center text-white text-[10px] shadow-sm ${e.type === 'cours_conduite' ? 'bg-green-500' : e.type.includes('code') ? 'bg-blue-500' : 'bg-red-500'}`} style={{ zIndex: 10 - i }}>
                                        {e.type === 'cours_conduite' ? '🚗' : e.type.includes('code') ? '📖' : '🎯'}
                                      </div>
                                    ))}
                                  </div>
                                  {dayEvents.length > 3 && (
                                    <div className="ml-1.5 text-[11px] font-bold text-gray-600">
                                      +{dayEvents.length - 3}
                                    </div>
                                  )}
                                  {dayEvents.length > 1 && dayEvents.length <= 3 && (
                                    <div className="ml-1.5 text-[11px] font-bold text-gray-600">
                                      +{dayEvents.length - 1}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )
                        ) : (
                          dayEvents.map((event) => {
                            const pos = getEventPosition(event);
                            return (
                              <div
                                key={event.id}
                                className={`absolute left-0.5 right-0.5 ${getEventStyle(event)} rounded-md px-1.5 py-0.5 cursor-pointer hover:shadow-md hover:opacity-90 transition overflow-hidden`}
                                style={{ top: `${pos.top}px`, height: `${pos.height}px`, zIndex: 10 }}
                                onClick={(e) => { e.stopPropagation(); handleEventClick(event); }}
                              >
                                <div className="text-[11px] font-semibold truncate leading-tight">{event.title}</div>
                                {event.subtitle && (
                                  <div className="text-[10px] text-gray-700 italic truncate leading-tight">
                                    👤 {event.subtitle}
                                  </div>
                                )}
                                {pos.height > 35 && (
                                  <div className="text-[10px] opacity-75 truncate mt-0.5">{event.startTime} - {event.endTime}</div>
                                )}
                                {pos.height > 50 && event.instructor && (
                                  <div className="text-[10px] opacity-60 truncate leading-tight">{event.instructor}</div>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && events.length === 0 && (
        <div className="text-center py-16">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Aucune séance planifiée cette semaine</p>
          <p className="text-gray-400 text-sm mt-1">Utilisez les flèches pour naviguer vers une autre semaine</p>
        </div>
      )}

      {/* Event detail popup */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={() => setSelectedEvent(null)}>
          <div className="fixed inset-0 bg-black/30" />
          <div className="relative bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm mx-4" onClick={(e) => e.stopPropagation()}>
            <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-3 ${getEventStyle(selectedEvent)}`}>
              {typeLabel(selectedEvent.type)}
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">{selectedEvent.title}</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span className="font-medium text-gray-500">Date</span>
                <span>{selectedEvent.day} {selectedEvent.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-500">Horaire</span>
                <span>{selectedEvent.startTime} — {selectedEvent.endTime}</span>
              </div>
              {selectedEvent.instructor && (
                <div className="flex justify-between">
                  <span className="font-medium text-gray-500">{selectedEvent.type.includes('code') ? 'Formateur' : 'Moniteur'}</span>
                  <span>{selectedEvent.instructor}</span>
                </div>
              )}
              {selectedEvent.vehicle && (
                <div className="flex justify-between">
                  <span className="font-medium text-gray-500">Véhicule</span>
                  <span>{selectedEvent.vehicle}</span>
                </div>
              )}
              {selectedEvent.location && (
                <div className="flex justify-between">
                  <span className="font-medium text-gray-500">Lieu</span>
                  <span>{selectedEvent.location}</span>
                </div>
              )}
              {selectedEvent.remarques && (
                <div className="pt-2 border-t">
                  <span className="font-medium text-gray-500 block mb-1">Remarques</span>
                  <span className="text-gray-700">{selectedEvent.remarques}</span>
                </div>
              )}
              {selectedEvent.type === 'cours_code' && (
                <div className="pt-2 border-t flex justify-between items-center">
                  <span className="font-medium text-gray-500">Inscriptions</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900">{selectedEvent.nbInscrits || 0}</span>
                    <span className="text-gray-400">/</span>
                    <span className="text-gray-600">{selectedEvent.capaciteMax || 10}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-2">
              {onCancelEvent && selectedEvent.type === 'cours_code' && selectedEvent.statut !== 'TERMINEE' && new Date(`${selectedEvent.date}T${selectedEvent.startTime}`) > new Date() && (
                <button
                  onClick={() => {
                    if (confirm('Voulez-vous vraiment annuler cette séance ?')) {
                      onCancelEvent(selectedEvent.id);
                      setSelectedEvent(null);
                    }
                  }}
                  className="w-full py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition font-bold text-sm border border-red-100"
                >
                  Annuler la séance
                </button>
              )}
              <button
                onClick={() => setSelectedEvent(null)}
                className="w-full py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium text-sm"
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
