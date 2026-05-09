import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarEvent {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  type: 'exam_code' | 'exam_conduite' | 'cours_conduite' | 'cours_code';
  title: string;
  location?: string;
  instructor?: string;
  eleveId?: string;
  date?: string;
  heure?: string;
  duree?: number;
}

interface ModernCalendarProps {
  events?: CalendarEvent[];
  currentWeekLabel?: string;
  onEventClick?: (event: CalendarEvent) => void;
  viewType?: 'week' | 'day' | 'month';
}

export function ModernCalendar({ 
  events = [], 
  currentWeekLabel = 'Fév 22 - Fév 28, 2026',
  onEventClick,
  viewType: initialViewType = 'week'
}: ModernCalendarProps) {
  const [viewType, setViewType] = useState<'week' | 'day' | 'month'>(initialViewType);

  const days = [
    { name: 'Sunday', shortName: 'Sunday', date: 'Fév 22' },
    { name: 'Monday', shortName: 'Monday', date: 'Fév 23' },
    { name: 'Tuesday', shortName: 'Tuesday', date: 'Fév 24' },
    { name: 'Wednesday', shortName: 'Wednesday', date: 'Fév 25' },
    { name: 'Thursday', shortName: 'Thursday', date: 'Fév 26' },
    { name: 'Friday', shortName: 'Friday', date: 'Fév 27' },
    { name: 'Saturday', shortName: 'Saturday', date: 'Fév 28' },
  ];

  // Mapping des jours français vers anglais pour la compatibilité
  const dayMapping: { [key: string]: string } = {
    'Dimanche': 'Sunday',
    'Lundi': 'Monday',
    'Mardi': 'Tuesday',
    'Mercredi': 'Wednesday',
    'Jeudi': 'Thursday',
    'Vendredi': 'Friday',
    'Samedi': 'Saturday'
  };

  // Générer les créneaux horaires de 12 AM à 11 PM
  const generateTimeSlots = () => {
    const slots = [];
    for (let i = 0; i < 24; i++) {
      const hour = i === 0 ? 12 : i > 12 ? i - 12 : i;
      const period = i < 12 ? 'AM' : 'PM';
      slots.push(`${hour} ${period}`);
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const getEventStyle = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'exam_code':
        return 'bg-blue-100 border-l-4 border-blue-500 text-blue-900';
      case 'exam_conduite':
        return 'bg-red-100 border-l-4 border-red-500 text-red-900';
      case 'cours_conduite':
        return 'bg-green-100 border-l-4 border-green-500 text-green-900';
      case 'cours_code':
        return 'bg-yellow-100 border-l-4 border-yellow-500 text-yellow-900';
      default:
        return 'bg-gray-100 border-l-4 border-gray-500 text-gray-900';
    }
  };

  // Convertir l'heure au format 24h vers le slot AM/PM
  const getSlotFromTime = (time: string): number => {
    const [hours] = time.split(':').map(Number);
    return hours;
  };

  // Calculer la position et la hauteur de l'événement
  const getEventPosition = (event: CalendarEvent) => {
    const [startHour, startMinute] = event.startTime.split(':').map(Number);
    const [endHour, endMinute] = event.endTime.split(':').map(Number);
    
    const startMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;
    const durationMinutes = endMinutes - startMinutes;
    
    // Chaque heure = 60px de hauteur
    const top = (startMinutes / 60) * 60 + (startMinute / 60) * 60;
    const height = (durationMinutes / 60) * 60;
    
    return { top, height };
  };

  // Obtenir les événements pour un jour et une heure spécifiques
  const getEventsForDayAndHour = (dayName: string, hour: number) => {
    return events.filter(event => {
      const mappedDay = dayMapping[event.day] || event.day;
      const eventHour = getSlotFromTime(event.startTime);
      return mappedDay === dayName && eventHour === hour;
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
      {/* Header avec navigation */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition text-sm font-medium">
              Previous
            </button>
            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition text-sm font-medium">
              Today
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition text-sm font-medium">
              Next
            </button>
          </div>

          <h2 className="text-xl font-semibold text-gray-900">{currentWeekLabel}</h2>

          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
            <button 
              onClick={() => setViewType('month')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                viewType === 'month' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-700 hover:bg-gray-200'
              }`}
            >
              Month
            </button>
            <button 
              onClick={() => setViewType('week')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                viewType === 'week' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-700 hover:bg-gray-200'
              }`}
            >
              Week
            </button>
            <button 
              onClick={() => setViewType('day')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                viewType === 'day' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-700 hover:bg-gray-200'
              }`}
            >
              Day
            </button>
          </div>
        </div>
      </div>

      {/* Vue Semaine */}
      {viewType === 'week' && (
        <div className="overflow-auto" style={{ maxHeight: '700px' }}>
          <div className="min-w-[1000px]">
            {/* En-tête des jours */}
            <div className="grid grid-cols-8 border-b border-gray-200 bg-gray-50 sticky top-0 z-20">
              <div className="p-3 border-r border-gray-200"></div>
              {days.map((day) => (
                <div key={day.name} className="p-3 text-center border-r border-gray-200">
                  <div className="font-semibold text-gray-900 text-sm">{day.shortName}</div>
                  <div className="text-xs text-gray-500 mt-1">{day.date}</div>
                </div>
              ))}
            </div>

            {/* Grille horaire */}
            <div className="relative">
              {timeSlots.map((slot, index) => (
                <div key={slot} className="grid grid-cols-8 border-b border-gray-200" style={{ height: '60px' }}>
                  {/* Colonne de temps */}
                  <div className="p-2 border-r border-gray-200 bg-gray-50 text-xs text-gray-600 text-right pr-2">
                    {slot}
                  </div>
                  
                  {/* Colonnes des jours */}
                  {days.map((day) => {
                    const dayEvents = getEventsForDayAndHour(day.name, index);
                    
                    return (
                      <div 
                        key={`${day.name}-${slot}`} 
                        className="relative border-r border-gray-200 hover:bg-gray-50 transition"
                      >
                        {dayEvents.map((event) => {
                          const position = getEventPosition(event);
                          return (
                            <div
                              key={event.id}
                              className={`absolute left-1 right-1 ${getEventStyle(event.type)} rounded px-2 py-1 cursor-pointer hover:opacity-90 transition overflow-hidden`}
                              style={{
                                top: `${position.top - (index * 60)}px`,
                                height: `${position.height}px`,
                                minHeight: '40px'
                              }}
                              onClick={() => onEventClick && onEventClick(event)}
                            >
                              <div className="text-xs font-semibold truncate">
                                {event.title}
                              </div>
                              {position.height > 40 && (
                                <div className="text-xs opacity-75 truncate">
                                  {event.startTime} - {event.endTime}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Vue Jour */}
      {viewType === 'day' && (
        <div className="p-6">
          <p className="text-gray-500 text-center">Vue jour - À implémenter</p>
        </div>
      )}

      {/* Vue Mois */}
      {viewType === 'month' && (
        <div className="p-6">
          <p className="text-gray-500 text-center">Vue mois - À implémenter</p>
        </div>
      )}
    </div>
  );
}
