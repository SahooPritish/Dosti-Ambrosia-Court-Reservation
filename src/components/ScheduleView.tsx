/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Calendar as CalIcon, Clock, Lock, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { Booking } from '../types';
import { getValidSlots, format12Hour, formatDateDisplay, isWeekend } from '../utils';

interface Props {
  bookings: Booking[];
  onSlotClick: (date: string, time: string) => void;
  goToBook: () => void;
}

export default function ScheduleView({ bookings, onSlotClick, goToBook }: Props) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const todayStr = new Date().toISOString().split('T')[0];
  const validSlots = useMemo(() => getValidSlots(selectedDate), [selectedDate]);

  const activeBookings = useMemo(() => {
    return bookings.filter(b => b.bookingDate === selectedDate && b.status !== 'Cancelled');
  }, [bookings, selectedDate]);

  const isDayWeekend = useMemo(() => isWeekend(selectedDate), [selectedDate]);
  
  const windows = useMemo(() => {
    return isDayWeekend 
      ? "7:00 AM – 1:00 PM and 5:00 PM – 11:00 PM"
      : "7:00 AM – 9:00 AM and 6:00 PM – 10:00 PM";
  }, [isDayWeekend]);

  // Identify gaps for "Court Closed" dividers
  const slotGroups = useMemo(() => {
    const groups: string[][] = [];
    if (validSlots.length === 0) return groups;
    
    let currentGroup: string[] = [validSlots[0]];
    for (let i = 1; i < validSlots.length; i++) {
      const prev = validSlots[i-1];
      const curr = validSlots[i];
      const [ph, pm] = prev.split(':').map(Number);
      const [ch, cm] = curr.split(':').map(Number);
      
      if (ch * 60 + cm === ph * 60 + pm + 30) {
        currentGroup.push(curr);
      } else {
        groups.push(currentGroup);
        currentGroup = [curr];
      }
    }
    groups.push(currentGroup);
    return groups;
  }, [validSlots]);

  return (
    <div className="space-y-6 pb-20">
      <h2 className="text-2xl font-black text-[var(--color-text)] mb-2">Court Schedule</h2>

      <div className="bg-surface rounded-[var(--radius-2xl)] p-6 md:p-8 border border-[var(--color-border)] shadow-[var(--shadow-md)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-black text-[var(--color-primary)] tracking-tight">Court Schedule</h3>
            <p className="text-sm text-[var(--color-text-muted)] font-medium">Viewing real-time availability</p>
          </div>
          <div className="relative">
            <CalIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-primary)]" size={18} />
            <input 
              type="date" 
              min={todayStr}
              className="w-full md:w-[240px] pl-11 pr-4 py-2.5 bg-[var(--color-surface-2)] border-2 border-[var(--color-border)] rounded-[var(--radius-lg)] font-bold text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] transition-all"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
            />
          </div>
        </div>

        <div className="inline-flex items-center gap-2 bg-[var(--color-primary-light)] border border-[var(--color-primary-border)] rounded-full px-4 py-2.5 mb-8">
          <Clock size={16} className="text-[var(--color-primary)]" />
          <span className="text-xs font-black text-[var(--color-primary)] uppercase tracking-wider">
            Hours: <span className="font-extrabold">{windows}</span>
          </span>
        </div>

        <div className="space-y-8">
          {slotGroups.map((group, groupIdx) => (
            <React.Fragment key={groupIdx}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.map(slot => {
                  const booked = activeBookings.find(b => b.startTime <= slot && b.endTime > slot);
                  const isPast = selectedDate === todayStr && slot < `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`;
                  
                  return (
                    <button
                      key={slot}
                      disabled={!!booked || isPast}
                      onClick={() => onSlotClick(selectedDate, slot)}
                      className={`relative flex items-center justify-between p-4 rounded-[var(--radius-xl)] border-2 transition-all overflow-hidden group ${
                        booked 
                          ? (booked.sport === 'Pickleball' 
                            ? 'border-[var(--color-pickleball)] bg-[var(--color-pickleball)] text-white shadow-md' 
                            : 'border-[var(--color-badminton)] bg-[var(--color-badminton)] text-white shadow-md')
                          : isPast
                            ? 'border-[var(--color-border)] bg-[var(--color-surface-offset)] opacity-50 grayscale cursor-not-allowed'
                            : 'border-[var(--color-primary-border)] bg-white text-[var(--color-primary)] hover:border-[var(--color-primary)] shadow-sm hover:shadow-md'
                      }`}
                    >
                      <div className="flex flex-col items-start">
                        <span className="text-base font-black tracking-tight">
                          {format12Hour(slot)}
                        </span>
                        <span className={`text-[10px] font-black uppercase tracking-widest ${booked || isPast ? 'opacity-80' : 'opacity-60 text-[var(--color-text-muted)]'}`}>
                          {booked ? `${booked.sport}` : isPast ? 'Closed/Past' : 'Available'}
                        </span>
                      </div>
                      
                      {booked && (
                        <div className="text-right">
                          <p className="text-[11px] font-black leading-none">{booked.flatNumber}</p>
                          <p className="text-[9px] font-bold opacity-80 truncate max-w-[80px]">{booked.playerNames[0]}</p>
                        </div>
                      )}
                      
                      {!booked && !isPast && (
                        <div className="w-8 h-8 rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all transform scale-90 group-hover:scale-100">
                          <Plus size={18} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              {groupIdx < slotGroups.length - 1 && (
                <div className="relative flex justify-center items-center py-4">
                  <div className="absolute inset-x-0 h-px bg-[var(--color-border)] border-t border-dashed" />
                  <span className="relative z-10 bg-[var(--color-surface)] px-4 text-[10px] font-black text-[var(--color-text-faint)] uppercase tracking-[0.3em]">── Court Closed ──</span>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {validSlots.length > 0 && activeBookings.length === validSlots.length && (
          <div className="mt-10 p-6 bg-[var(--color-cancelled-bg)] border border-[var(--color-cancelled)]/20 rounded-[var(--radius-xl)] text-center shadow-inner">
            <p className="text-[var(--color-cancelled)] font-black uppercase tracking-widest text-sm">⚠️ All slots fully booked</p>
            <p className="text-xs text-[var(--color-text-muted)] mt-1 font-bold">Please check another date for availability.</p>
          </div>
        )}
      </div>

      {activeBookings.length === 0 && (
        <div className="text-center py-20 bg-[var(--color-surface)] rounded-[var(--radius-2xl)] border-2 border-dashed border-[var(--color-border)] shadow-inner">
          <div className="w-16 h-16 bg-[var(--color-primary-light)] text-[var(--color-primary)] rounded-full flex items-center justify-center mx-auto mb-4">
            <CalIcon size={32} />
          </div>
          <h3 className="text-lg font-black text-[var(--color-text)]">Court is Free!</h3>
          <p className="text-sm text-[var(--color-text-muted)] font-medium mt-1">No bookings on this date. Be the first to reserve.</p>
          <button 
            onClick={goToBook}
            className="mt-6 px-8 h-[44px] bg-[var(--color-primary)] text-white rounded-full font-bold shadow-md hover:bg-[var(--color-primary-hover)] transition-all"
          >
            Reserve Now
          </button>
        </div>
      )}
    </div>
  );
}
