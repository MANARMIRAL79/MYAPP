
import React from 'react';
import { ScheduleEntry } from '../types';
import { Clock, MapPin, User, Trash2, Plus, Calendar as CalendarIcon, Edit2 } from 'lucide-react';

interface WeeklyScheduleProps {
  entries: ScheduleEntry[];
  isEditable?: boolean;
  onDeleteEntry?: (id: string) => void;
  onEditEntry?: (entry: ScheduleEntry) => void;
  onAddEntry?: (day: string) => void;
}

const WeeklySchedule: React.FC<WeeklyScheduleProps> = ({ entries, isEditable, onDeleteEntry, onEditEntry, onAddEntry }) => {
  // تحديث الأيام لتبدأ من السبت وتنتهي بالخميس
  const days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
  
  return (
    <div className="space-y-4">
      {days.map(day => (
        <div key={day} className="bg-white rounded-[2rem] border shadow-sm overflow-hidden transition-all">
          <div className="bg-gray-50/80 px-5 py-4 flex justify-between items-center border-b">
            <h3 className="text-sm font-black text-indigo-700 flex items-center gap-2">
              <CalendarIcon size={16} /> {day}
            </h3>
            {isEditable && onAddEntry && (
              <button 
                onClick={() => onAddEntry(day)}
                className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all active:scale-90 shadow-lg shadow-indigo-100"
              >
                <Plus size={14} />
              </button>
            )}
          </div>
          <div className="p-4 space-y-3">
            {entries.filter(e => e.day === day).map(entry => (
              <div key={entry.id} className="bg-white p-4 rounded-2xl border border-gray-100 flex flex-col gap-2 relative group transition-all hover:border-indigo-300 hover:shadow-md">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Clock size={12} className="text-indigo-500" />
                    <span className="text-[10px] font-black text-gray-700">{entry.time}</span>
                  </div>
                  {isEditable && (
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => onEditEntry?.(entry)} 
                        className="p-1.5 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => onDeleteEntry?.(entry.id)} 
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
                <h4 className="text-sm font-black text-gray-900">{entry.subject}</h4>
                <div className="flex flex-wrap items-center gap-4 text-[10px] text-gray-500 font-bold">
                  <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-md">
                    <User size={12} className="text-gray-400" /> 
                    <span>{entry.teacher}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-md">
                    <MapPin size={12} className="text-gray-400" /> 
                    <span>{entry.room}</span>
                  </div>
                </div>
              </div>
            ))}
            {entries.filter(e => e.day === day).length === 0 && (
              <div className="py-6 text-center">
                <p className="text-[10px] text-gray-300 font-black uppercase tracking-widest italic">لا توجد حصص مجدولة</p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default WeeklySchedule;
