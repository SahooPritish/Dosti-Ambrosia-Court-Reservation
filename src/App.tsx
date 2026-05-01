/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  PlusCircle, 
  Calendar, 
  User, 
  Settings, 
  ShieldCheck, 
  Clock, 
  Search, 
  Moon, 
  Sun,
  LayoutDashboard,
  CheckCircle,
  AlertCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
  MapPin,
  Phone,
  Trash2,
  Edit,
  Printer
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Booking, TabType, Sport, BookingStatus, PaymentMode } from './types';
import { getInitialBookings, ADMIN_PIN } from './constants';
import { 
  getValidSlots, 
  format12Hour, 
  formatDateDisplay, 
  canModifyBooking, 
  generateBookingId,
  addMinutes,
  validateSlotBoundary
} from './utils';

// Sub-components
import BookingForm from './components/BookingForm';
import MyBookings from './components/MyBookings';
import ScheduleView from './components/ScheduleView';
import AdminModal from './components/AdminModal';
import SOPSection from './components/SOPSection';
import LegalModal from './components/LegalModal';

export default function App() {
  const [bookings, setBookings] = useState<Booking[]>(getInitialBookings());
  const [idCounter, setIdCounter] = useState(6);
  const [activeTab, setActiveTab] = useState<TabType>('book');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);
  
  // Schedule state sharing
  const [prefilledDate, setPrefilledDate] = useState<string>('');
  const [prefilledTime, setPrefilledTime] = useState<string>('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleCreateBooking = (newBooking: Booking) => {
    setBookings(prev => [...prev, newBooking]);
    setIdCounter(prev => prev + 1);
  };

  const handleUpdateBooking = (id: string, updates: Partial<Booking>) => {
    // Overlap check for updates that change time/date
    if (updates.bookingDate || updates.startTime || updates.endTime) {
      const b = bookings.find(x => x.id === id)!;
      const targetDate = updates.bookingDate || b.bookingDate;
      const targetStart = updates.startTime || b.startTime;
      const targetEnd = updates.endTime || b.endTime;
      
      const hasOverlap = bookings.some(x => 
        x.id !== id &&
        x.status !== 'Cancelled' && 
        x.bookingDate === targetDate && 
        ((targetStart >= x.startTime && targetStart < x.endTime) || 
         (targetEnd > x.startTime && targetEnd <= x.endTime) || 
         (targetStart <= x.startTime && targetEnd >= x.endTime))
      );

      if (hasOverlap) {
        alert("This slot is already booked. Please choose a different time.");
        return;
      }
    }
    setBookings(prev => prev.map(b => b.id === id ? { ...b, ...updates, updatedAt: new Date().toISOString() } : b));
  };

  const handleDeleteBooking = (id: string) => {
    setBookings(prev => prev.filter(b => b.id !== id));
  };

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const goToBookSlot = (date: string, time: string) => {
    setPrefilledDate(date);
    setPrefilledTime(time);
    setActiveTab('book');
  };

  // Admin Capability 3: Edit booking
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  const startEdit = (b: Booking) => {
    setEditingBooking(b);
    setActiveTab('book');
    if (showAdmin) setShowAdmin(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[var(--color-primary)] px-4 py-4 md:px-8 shadow-[var(--shadow-md)] no-print">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-3xl md:text-4xl" role="img" aria-label="shuttlecock">🏸</div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-white leading-none tracking-tight">
                Ambrosia Court
              </h1>
              <p className="text-[10px] md:text-xs text-white/70 font-bold uppercase tracking-widest mt-1">
                Pickleball & Badminton · Wadala
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={toggleTheme}
              className="px-3 py-1.5 rounded-full border border-white/20 text-white hover:bg-white/10 transition-colors flex items-center gap-2 text-xs font-bold"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              <span className="hidden sm:inline">{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
            
            <button 
              onClick={() => setShowAdmin(true)}
              className="px-4 py-1.5 rounded-full border border-white/20 text-white hover:bg-white/10 transition-colors flex items-center gap-2 text-xs font-bold"
            >
              <ShieldCheck size={16} />
              <span>Admin</span>
            </button>
          </div>
        </div>
        {/* Accent Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[var(--color-accent)]" />
      </header>

      {/* Tabs */}
      <nav className="sticky top-[73px] z-20 bg-surface border-b border-[var(--color-border)] flex justify-center no-print shadow-sm overflow-x-auto">
        <div className="flex w-full max-w-lg min-w-[360px]">
          {(['book', 'my-bookings', 'schedule'] as TabType[]).map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setEditingBooking(null); }}
              className={`flex-1 py-4 text-xs md:text-sm font-bold transition-all relative whitespace-nowrap px-2 ${
                activeTab === tab ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              <span className="uppercase tracking-wider">
                {tab === 'book' ? (editingBooking ? 'Edit Booking' : 'Book Court') : 
                 tab === 'my-bookings' ? 'My Bookings' : 'Schedule'}
              </span>
              {activeTab === tab && (
                <motion.div 
                  layoutId="activeTabIndicator"
                  className="absolute bottom-0 left-0 right-0 h-[3px] bg-[var(--color-accent)]" 
                />
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-8">
        <AnimatePresence mode="wait">
          {activeTab === 'book' && (
            <motion.div
              key="book"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
            >
              <BookingForm 
                bookings={bookings}
                idCounter={idCounter}
                onBookingCreated={handleCreateBooking}
                onBookingUpdated={handleUpdateBooking}
                editingBooking={editingBooking}
                prefilledDate={prefilledDate}
                prefilledTime={prefilledTime}
                clearPrefills={() => { setPrefilledDate(''); setPrefilledTime(''); setEditingBooking(null); }}
              />
            </motion.div>
          )}

          {activeTab === 'my-bookings' && (
            <motion.div
              key="my-bookings"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
            >
              <MyBookings 
                bookings={bookings}
                onUpdate={handleUpdateBooking}
                onEdit={startEdit}
                onCancel={(id) => handleUpdateBooking(id, { status: 'Cancelled' })}
                goToBook={() => setActiveTab('book')}
              />
            </motion.div>
          )}

          {activeTab === 'schedule' && (
            <motion.div
              key="schedule"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
            >
              <ScheduleView 
                bookings={bookings}
                onSlotClick={goToBookSlot}
                goToBook={() => setActiveTab('book')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer / SOP */}
      <footer className="no-print mt-auto">
        <SOPSection />
        <div className="app-footer">
          <p>© 2026 Dosti Ambrosia Pickleball and Badminton Committee</p>
          <p>By using this app, you agree to the Terms & Conditions and Privacy Policy.</p>
        </div>
      </footer>

      <AnimatePresence>
        {legalModal && (
          <LegalModal 
            type={legalModal} 
            onClose={() => setLegalModal(null)} 
          />
        )}
      </AnimatePresence>

      {/* Admin UI */}
      <AdminModal 
        isOpen={showAdmin}
        onClose={() => setShowAdmin(false)}
        bookings={bookings}
        isAuthed={adminAuthed}
        setAuthed={setAdminAuthed}
        onUpdate={handleUpdateBooking}
        onEdit={startEdit}
        onDelete={handleDeleteBooking}
      />
    </div>
  );
}
