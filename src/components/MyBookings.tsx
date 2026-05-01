/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Search, Clock, Calendar, Users, MapPin, AlertTriangle, Edit, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Booking } from '../types';
import { format12Hour, formatDateDisplay, canModifyBooking } from '../utils';

interface Props {
  bookings: Booking[];
  onUpdate: (id: string, updates: Partial<Booking>) => void;
  onEdit: (booking: Booking) => void;
  onCancel: (id: string) => void;
  goToBook: () => void;
}

export default function MyBookings({ bookings, onUpdate, onEdit, onCancel, goToBook }: Props) {
  const [searchTerm, setSearchTerm] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const filteredBookings = useMemo(() => {
    if (!hasSearched || !searchTerm.trim()) return [];
    
    const term = searchTerm.trim().toUpperCase();
    return bookings
      .filter(b => b.flatNumber === term)
      .sort((a, b) => {
        if (a.bookingDate !== b.bookingDate) return a.bookingDate.localeCompare(b.bookingDate);
        return a.startTime.localeCompare(b.startTime);
      });
  }, [bookings, searchTerm, hasSearched]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setHasSearched(true);
    }
  };

  const handleCancelClick = (bookingId: string) => {
    if (confirm(`Cancel booking ${bookingId}? This cannot be undone.`)) {
      onCancel(bookingId);
    }
  };

  const clearSearch = () => {
    setSearchTerm('');
    setHasSearched(false);
  };

  return (
    <div className="space-y-6 pb-20">
      <h2 className="text-2xl font-black text-[var(--color-text)] mb-2">My Bookings</h2>

      {/* Search Bar / Panel */}
      <div className="bg-surface rounded-[var(--radius-2xl)] p-6 md:p-8 border border-[var(--color-border)] shadow-[var(--shadow-md)]">
        <form onSubmit={handleSearch} className="flex flex-col items-center text-center max-w-sm mx-auto">
          {!hasSearched && (
            <div className="mb-6">
              <div className="w-16 h-16 bg-[var(--color-primary-light)] text-[var(--color-primary)] rounded-full flex items-center justify-center mx-auto mb-4">
                <Search size={32} />
              </div>
              <h3 className="text-xl font-black text-[var(--color-text)]">Find Your Bookings</h3>
              <p className="text-sm text-[var(--color-text-muted)] font-medium mt-1">Enter your flat number to see your reservations</p>
            </div>
          )}

          <div className="w-full space-y-4">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" size={18} />
              <input 
                type="text"
                className="w-full pl-11 pr-4 py-3 bg-[var(--color-surface-2)] border-2 border-[var(--color-border)] rounded-[var(--radius-full)] font-black uppercase text-lg text-[var(--color-text)] focus:border-[var(--color-primary)] outline-none transition-all placeholder:text-[var(--color-text-faint)]"
                placeholder="E.G. A-1201"
                value={searchTerm}
                onChange={e => {
                  setSearchTerm(e.target.value.toUpperCase());
                  if (hasSearched) setHasSearched(false);
                }}
              />
            </div>
            
            <div className="flex gap-2 w-full">
              <button 
                type="submit"
                disabled={!searchTerm.trim()}
                className="btn-primary flex-1 h-[48px] shadow-[var(--shadow-lg)] shadow-[var(--color-primary)]/20"
              >
                Find My Bookings
              </button>
              {hasSearched && (
                <button 
                  type="button"
                  onClick={clearSearch}
                  className="px-6 rounded-full border-2 border-[var(--color-border)] text-[var(--color-text-muted)] font-bold hover:bg-[var(--color-surface-offset)] transition-all"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      {hasSearched && (
        <div className="space-y-4">
          {filteredBookings.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              <AnimatePresence mode="popLayout">
                {filteredBookings.map((booking) => {
                  const canMod = canModifyBooking(booking.bookingDate, booking.startTime);
                  const isCancelled = booking.status === 'Cancelled';
                  
                  return (
                    <motion.div
                      layout
                      key={booking.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={`bg-surface border-l-4 border-[var(--color-border)] rounded-[var(--radius-xl)] shadow-[var(--shadow-sm)] overflow-hidden flex flex-col ${
                        booking.sport === 'Pickleball' ? 'border-l-[var(--color-pickleball)]' : 'border-l-[var(--color-badminton)]'
                      } ${isCancelled ? 'opacity-60 grayscale' : ''}`}
                    >
                      <div className="p-5 flex-1">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-black text-[var(--color-text-faint)] uppercase tracking-tighter self-center">{booking.id}</span>
                            <span className={`badge ${
                              booking.sport === 'Pickleball' ? 'bg-[var(--color-pickleball-bg)] text-[var(--color-pickleball)]' : 'bg-[var(--color-badminton-bg)] text-[var(--color-badminton)]'
                            }`}>
                              {booking.sport}
                            </span>
                            <span className={`badge ${
                              booking.status === 'Confirmed' ? 'bg-[var(--color-confirmed-bg)] text-[var(--color-confirmed)]' :
                              booking.status === 'Cancelled' ? 'bg-[var(--color-cancelled-bg)] text-[var(--color-cancelled)]' :
                              'bg-[var(--color-pending-bg)] text-[var(--color-pending)]'
                            }`}>
                              {booking.status}
                            </span>
                          </div>
                          
                          <div className="flex gap-1">
                            <button 
                              onClick={() => onEdit(booking)}
                              disabled={isCancelled || !canMod}
                              className="p-2 rounded-full hover:bg-[var(--color-surface-offset)] text-[var(--color-primary)] disabled:opacity-30 transition-all"
                            >
                              <Edit size={16} />
                            </button>
                            <button 
                              onClick={() => handleCancelClick(booking.id)}
                              disabled={isCancelled || !canMod}
                              className="p-2 rounded-full hover:bg-[var(--color-surface-offset)] text-[var(--color-cancelled)] disabled:opacity-30 transition-all"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>

                        <div className="mb-4">
                          <h3 className="text-lg font-black text-[var(--color-text)] leading-tight">
                            {formatDateDisplay(booking.bookingDate)}
                          </h3>
                          <div className="text-xl font-bold text-[var(--color-primary)] tracking-tight">
                            {format12Hour(booking.startTime)} – {format12Hour(booking.endTime)}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-y-3 gap-x-4 py-3 border-t border-[var(--color-divider)]">
                          <div>
                            <p className="text-[9px] font-black text-[var(--color-text-faint)] uppercase tracking-widest">Players</p>
                            <p className="text-xs font-bold text-[var(--color-text-muted)] truncate">{booking.playerNames.join(', ')}</p>
                          </div>
                          <div>
                            <p className="text-[9px] font-black text-[var(--color-text-faint)] uppercase tracking-widest">Duration</p>
                            <p className="text-xs font-bold text-[var(--color-text-muted)]">{booking.duration} Minutes</p>
                          </div>
                          <div>
                            <p className="text-[9px] font-black text-[var(--color-text-faint)] uppercase tracking-widest">Total Pay</p>
                            <p className="text-sm font-black text-[var(--color-primary)]">₹{booking.totalAmount}</p>
                          </div>
                          <div>
                            <p className="text-[9px] font-black text-[var(--color-text-faint)] uppercase tracking-widest">Non-Ambrosia</p>
                            <p className="text-xs font-bold text-[var(--color-text-muted)]">{booking.hasNonAmbrosia ? 'Yes' : 'No'}</p>
                          </div>
                        </div>

                        {!canMod && !isCancelled && (
                          <div className="mt-3 flex items-center gap-1.5 text-[9px] font-black text-[var(--color-cancelled)] uppercase italic bg-[var(--color-cancelled-bg)]/30 p-2 rounded-lg border border-[var(--color-cancelled)]/10">
                            <Clock size={10} />
                            Changes not allowed within 2 hours of slot.
                          </div>
                        )}
                      </div>

                      {booking.status === 'Pending Payment' && (
                        <div className="bg-[var(--color-pending-bg)] px-5 py-2.5 flex items-center justify-between border-t border-[var(--color-pending)]/20 shadow-inner">
                          <span className="text-[10px] font-black text-[var(--color-pending)] flex items-center gap-1.5 uppercase">
                            <AlertTriangle size={14} className="shrink-0" />
                            Pay ₹{booking.totalAmount} to Court Manager via UPI or Cash
                          </span>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          ) : (
            <div className="text-center py-20 bg-[var(--color-surface)] rounded-[var(--radius-2xl)] border-2 border-dashed border-[var(--color-border)] shadow-inner">
              <div className="w-16 h-16 bg-[var(--color-surface-offset)] text-[var(--color-text-faint)] rounded-full flex items-center justify-center mx-auto mb-4">
                <Search size={32} />
              </div>
              <h3 className="text-lg font-black text-[var(--color-text)]">No Bookings Found</h3>
              <p className="text-sm text-[var(--color-text-muted)] font-medium mt-1 max-w-xs mx-auto">
                No reservations found for Flat <span className="text-[var(--color-primary)] font-black">{searchTerm}</span>.
              </p>
              <button 
                onClick={goToBook}
                className="mt-6 px-8 h-[44px] bg-[var(--color-primary)] text-white rounded-full font-bold shadow-md hover:bg-[var(--color-primary-hover)] transition-all"
              >
                Book a Court
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
