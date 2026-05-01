/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  User,
  Clock, 
  Calendar as CalIcon, 
  Info, 
  CreditCard,
  Plus,
  Minus,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Booking, Sport } from '../types';
import { 
  getValidSlots, 
  format12Hour, 
  formatDateDisplay,
  addMinutes, 
  generateBookingId,
  validateSlotBoundary
} from '../utils';
import { 
  COURT_RATE_AMBROSIA, 
  COURT_RATE_NON_AMBROSIA, 
  PADDLE_RATE_PER_SLOT 
} from '../constants';

interface Props {
  bookings: Booking[];
  idCounter: number;
  onBookingCreated: (booking: Booking) => void;
  onBookingUpdated: (id: string, updates: Partial<Booking>) => void;
  editingBooking: Booking | null;
  prefilledDate: string;
  prefilledTime: string;
  clearPrefills: () => void;
}

export default function BookingForm({ 
  bookings, 
  idCounter, 
  onBookingCreated,
  onBookingUpdated,
  editingBooking,
  prefilledDate,
  prefilledTime,
  clearPrefills
}: Props) {
  const [formData, setFormData] = useState({
    residentName: '',
    flatNumber: '',
    sport: 'Pickleball' as Sport,
    bookingDate: new Date().toISOString().split('T')[0],
    startTime: '',
    duration: 30 as 30 | 60,
    hasNonAmbrosia: false,
    playerNames: [''],
    mobileNumber: '',
    paddleRental: false,
    numberOfPaddles: 1,
    notes: ''
  });

  const [error, setError] = useState<string | null>(null);
  const [submittedBooking, setSubmittedBooking] = useState<Booking | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle Edits
  useEffect(() => {
    if (editingBooking) {
      setFormData({
        residentName: editingBooking.residentName,
        flatNumber: editingBooking.flatNumber,
        sport: editingBooking.sport,
        bookingDate: editingBooking.bookingDate,
        startTime: editingBooking.startTime,
        duration: editingBooking.duration,
        hasNonAmbrosia: editingBooking.hasNonAmbrosia,
        playerNames: [...editingBooking.playerNames],
        mobileNumber: editingBooking.mobileNumber,
        paddleRental: editingBooking.paddleRental,
        numberOfPaddles: editingBooking.numberOfPaddles || 1,
        notes: editingBooking.notes
      });
    }
  }, [editingBooking]);

  // Handle prefills from Schedule Tab
  useEffect(() => {
    if (prefilledDate) {
      setFormData(prev => ({ ...prev, bookingDate: prefilledDate }));
    }
    if (prefilledTime) {
      setFormData(prev => ({ ...prev, startTime: prefilledTime }));
    }
    if (prefilledDate || prefilledTime) {
      clearPrefills();
    }
  }, [prefilledDate, prefilledTime]);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const maxDateStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return d.toISOString().split('T')[0];
  }, []);

  const availableSlots = useMemo(() => {
    const slots = getValidSlots(formData.bookingDate);
    if (formData.bookingDate === todayStr) {
      const now = new Date();
      const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      return slots.filter(s => s > currentHHMM);
    }
    return slots;
  }, [formData.bookingDate, todayStr]);

  // Pricing Calculation
  const costs = useMemo(() => {
    const slots = formData.duration / 30;
    const courtRate = formData.hasNonAmbrosia ? COURT_RATE_NON_AMBROSIA : COURT_RATE_AMBROSIA;
    const courtCharge = courtRate * slots;
    const paddleCharge = (formData.sport === 'Pickleball' && formData.paddleRental)
      ? formData.numberOfPaddles * PADDLE_RATE_PER_SLOT * slots
      : 0;
    return { courtCharge, paddleCharge, totalAmount: courtCharge + paddleCharge };
  }, [formData.duration, formData.hasNonAmbrosia, formData.sport, formData.paddleRental, formData.numberOfPaddles]);

  const endTimeDisplay = useMemo(() => {
    if (!formData.startTime) return '--:--';
    return format12Hour(addMinutes(formData.startTime, formData.duration));
  }, [formData.startTime, formData.duration]);

  const handlePlayerNameChange = (index: number, val: string) => {
    const newNames = [...formData.playerNames];
    newNames[index] = val;
    setFormData({ ...formData, playerNames: newNames });
  };

  const addPlayer = () => {
    if (formData.playerNames.length < 4) {
      setFormData({ ...formData, playerNames: [...formData.playerNames, ''] });
    }
  };

  const removePlayer = (index: number) => {
    if (formData.playerNames.length > 1) {
      setFormData({ ...formData, playerNames: formData.playerNames.filter((_, i) => i !== index) });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const { residentName, flatNumber, bookingDate, startTime, duration, playerNames, mobileNumber } = formData;

    // Validations
    if (!residentName.trim()) { setError("Resident Name is required."); setIsSubmitting(false); return; }
    if (!flatNumber.trim()) { setError("Flat Number is required."); setIsSubmitting(false); return; }
    
    if (bookingDate < todayStr) { setError("Cannot book in the past."); setIsSubmitting(false); return; }
    
    if (!startTime) { setError("Please select a valid start time."); setIsSubmitting(false); return; }

    if (bookingDate === todayStr) {
      const now = new Date();
      const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      if (startTime <= currentHHMM) { setError("Cannot book a past slot today."); setIsSubmitting(false); return; }
    }

    if (!validateSlotBoundary(startTime, duration, bookingDate)) {
      setError("This slot crosses the end of the operating window. Please select an earlier start time or 30 minutes.");
      setIsSubmitting(false);
      return;
    }

    const endTime = addMinutes(startTime, duration);
    const hasOverlap = bookings.some(b => 
      b.id !== (editingBooking?.id || '') &&
      b.status !== 'Cancelled' && 
      b.bookingDate === bookingDate && 
      ((startTime >= b.startTime && startTime < b.endTime) || 
       (endTime > b.startTime && endTime <= b.endTime) || 
       (startTime <= b.startTime && endTime >= b.endTime))
    );

    if (hasOverlap) {
      setError("This slot is already booked. Please choose a different time.");
      setIsSubmitting(false);
      return;
    }

    if (playerNames.some(n => !n.trim())) { setError("All player names must be filled."); setIsSubmitting(false); return; }

    if (mobileNumber && !/^[6-9]\d{9}$/.test(mobileNumber)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      setIsSubmitting(false);
      return;
    }

    if (editingBooking) {
      onBookingUpdated(editingBooking.id, {
        residentName: residentName.trim(),
        flatNumber: flatNumber.trim().toUpperCase(),
        sport: formData.sport,
        bookingDate,
        startTime,
        endTime,
        duration,
        playerNames: playerNames.map(n => n.trim()),
        hasNonAmbrosia: formData.hasNonAmbrosia,
        mobileNumber,
        paddleRental: formData.sport === 'Pickleball' && formData.paddleRental,
        numberOfPaddles: formData.sport === 'Pickleball' && formData.paddleRental ? formData.numberOfPaddles : 0,
        courtCharge: costs.courtCharge,
        paddleRentalCharge: costs.paddleCharge,
        totalAmount: costs.totalAmount,
        notes: formData.notes.replace(/<[^>]*>/g, '').trim(),
      });
      alert("Booking updated successfully!");
      clearPrefills();
    } else {
      const newBooking: Booking = {
        id: generateBookingId(idCounter),
        residentName: residentName.trim(),
        flatNumber: flatNumber.trim().toUpperCase(),
        sport: formData.sport,
        bookingDate,
        startTime,
        endTime,
        duration,
        playerNames: playerNames.map(n => n.trim()),
        hasNonAmbrosia: formData.hasNonAmbrosia,
        mobileNumber,
        paddleRental: formData.sport === 'Pickleball' && formData.paddleRental,
        numberOfPaddles: formData.sport === 'Pickleball' && formData.paddleRental ? formData.numberOfPaddles : 0,
        courtCharge: costs.courtCharge,
        paddleRentalCharge: costs.paddleCharge,
        totalAmount: costs.totalAmount,
        paymentMode: "",
        status: 'Pending Payment',
        notes: formData.notes.replace(/<[^>]*>/g, '').trim(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      onBookingCreated(newBooking);
      setSubmittedBooking(newBooking);
    }
    
    setIsSubmitting(false);
  };

  const resetForm = () => {
    setFormData({
      residentName: '',
      flatNumber: '',
      sport: 'Pickleball',
      bookingDate: new Date().toISOString().split('T')[0],
      startTime: '',
      duration: 30,
      hasNonAmbrosia: false,
      playerNames: [''],
      mobileNumber: '',
      paddleRental: false,
      numberOfPaddles: 1,
      notes: ''
    });
    setSubmittedBooking(null);
    setError(null);
  };

  if (submittedBooking) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-surface border border-[var(--border)] rounded-2xl p-6 md:p-8 shadow-xl"
        >
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-16 h-16 bg-success/20 text-success rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 size={40} />
            </div>
            <h2 className="text-2xl font-bold text-primary">Booking Submitted!</h2>
            <p className="text-text-muted font-medium">Reference ID: {submittedBooking.id}</p>
          </div>

          <div className="space-y-4 border-t border-b border-[var(--border)] py-6 mb-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-text-muted flex items-center gap-1"><CalIcon size={14}/> Date</p>
                <p className="font-bold">{formatDateDisplay(submittedBooking.bookingDate)}</p>
              </div>
              <div>
                <p className="text-text-muted flex items-center gap-1"><Clock size={14}/> Time</p>
                <p className="font-bold">{format12Hour(submittedBooking.startTime)} – {format12Hour(submittedBooking.endTime)}</p>
              </div>
              <div>
                <p className="text-text-muted">Resident</p>
                <p className="font-bold">{submittedBooking.residentName} ({submittedBooking.flatNumber})</p>
              </div>
              <div>
                <p className="text-text-muted">Sport</p>
                <p className="font-bold capitalize">{submittedBooking.sport}</p>
              </div>
            </div>
            
            <div className="p-5 bg-amber-50 rounded-2xl border border-amber-200">
              <h4 className="text-amber-800 font-bold mb-3 flex items-center gap-2">
                <AlertCircle size={18} />
                Action Required: Secure Your Slot
              </h4>
              <ul className="text-sm text-amber-900 space-y-3">
                <li className="flex gap-2">
                  <span className="bg-amber-200 text-amber-900 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">1</span>
                  <span>UPI ID or QR Code will be shared with you on <strong>WhatsApp</strong> within 15 minutes.</span>
                </li>
                <li className="flex gap-2">
                  <span className="bg-amber-200 text-amber-900 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">2</span>
                  <span>Complete payment of <strong>₹{submittedBooking.totalAmount}</strong> using any UPI app.</span>
                </li>
                <li className="flex gap-2">
                  <span className="bg-amber-200 text-amber-900 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">3</span>
                  <span>Share the <strong>Payment Screenshot</strong> with the Admin on WhatsApp to confirm your booking.</span>
                </li>
              </ul>
            </div>
          </div>

          <button 
            onClick={resetForm}
            className="w-full py-4 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:bg-primary-hover transition-all"
          >
            Make Another Booking
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
      <h2 className="text-2xl font-black text-text mb-2 md:col-span-2">Reserve the Court</h2>
      
      {/* Left Column: Core Details */}
      <div className="space-y-6">
        <section className="bg-surface rounded-2xl p-6 border border-[var(--color-border)] shadow-[var(--shadow-md)]">
          <h3 className="text-lg font-extrabold mb-4 flex items-center gap-2 text-[var(--color-primary)]">
            <User size={20} /> Resident Details
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[var(--color-text)] mb-1.5 ml-1">Resident Name</label>
              <input 
                type="text" 
                maxLength={60}
                required
                className="input-field"
                placeholder="Full Name as per Society Records"
                value={formData.residentName}
                onChange={e => setFormData({...formData, residentName: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--color-text)] mb-1.5 ml-1">Flat Number</label>
              <input 
                type="text" 
                maxLength={10}
                required
                className="input-field"
                placeholder="e.g. A-1201"
                value={formData.flatNumber}
                onChange={e => setFormData({...formData, flatNumber: e.target.value.toUpperCase()})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--color-text)] mb-1.5 ml-1">Mobile Number (Optional)</label>
              <input 
                type="text" 
                maxLength={10}
                className="input-field"
                placeholder="10-digit number"
                value={formData.mobileNumber}
                onChange={e => setFormData({...formData, mobileNumber: e.target.value.replace(/\D/g, '').slice(0, 10)})}
              />
            </div>
          </div>
        </section>

        <section className="bg-surface rounded-2xl p-6 border border-[var(--color-border)] shadow-[var(--shadow-md)]">
          <h3 className="text-lg font-extrabold mb-4 flex items-center gap-2 text-[var(--color-primary)]">
            <CalIcon size={20} /> Schedule
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-[var(--color-text)] mb-1.5 ml-1">Booking Date</label>
              <input 
                type="date" 
                min={todayStr}
                max={maxDateStr}
                required
                className="input-field"
                value={formData.bookingDate}
                onChange={e => setFormData({...formData, bookingDate: e.target.value, startTime: ''})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--color-text)] mb-1.5 ml-1">Start Time</label>
              <select 
                className="input-field"
                required
                value={formData.startTime}
                onChange={e => setFormData({...formData, startTime: e.target.value})}
              >
                <option value="">Select Time</option>
                {availableSlots.length === 0 ? (
                  <option disabled>No slots available</option>
                ) : (
                  availableSlots.map(s => (
                    <option key={s} value={s}>{format12Hour(s)}</option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--color-text)] mb-1.5 ml-1">Duration</label>
              <select 
                className="input-field"
                value={formData.duration}
                onChange={e => setFormData({...formData, duration: Number(e.target.value) as 30 | 60})}
              >
                <option value={30}>30 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>
            <div className="col-span-2 bg-[var(--color-primary-light)] p-3 rounded-lg flex justify-between items-center border border-[var(--color-primary-border)]">
              <span className="text-sm font-bold text-[var(--color-primary)]">End Time</span>
              <span className="text-lg font-black text-[var(--color-primary)]">{endTimeDisplay}</span>
            </div>
          </div>
        </section>
      </div>

      {/* Right Column: Sport & Players */}
      <div className="space-y-6">
        <section className="bg-surface rounded-2xl p-6 border border-[var(--color-border)] shadow-[var(--shadow-md)]">
          <h3 className="text-lg font-extrabold mb-4 flex items-center gap-2 text-[var(--color-primary)]">
            🏸 Sport & Options
          </h3>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-[var(--color-text)] mb-3 ml-1">Select Sport</label>
              <div className="grid grid-cols-2 gap-3">
                {(['Pickleball', 'Badminton'] as Sport[]).map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setFormData({...formData, sport: s, paddleRental: false})}
                    className={`relative p-5 rounded-[var(--radius-xl)] border-2 transition-all flex flex-col items-center justify-center gap-2 group ${
                      formData.sport === s 
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)] text-[var(--color-primary)]' 
                      : 'border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-text-muted)] hover:border-[var(--color-primary-border)]'
                    }`}
                  >
                    <span className="text-4xl">{s === 'Pickleball' ? '🏓' : '🏸'}</span>
                    <span className="font-bold uppercase tracking-wide text-xs">{s}</span>
                    {formData.sport === s && (
                      <div className="absolute top-2 right-2 flex items-center justify-center w-5 h-5 bg-[var(--color-primary)] text-white rounded-full">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {formData.sport === 'Badminton' && (
              <p className="text-[10px] text-[var(--color-badminton)] font-black flex items-center gap-2 bg-[var(--color-badminton-bg)] p-3 rounded-lg border border-[var(--color-badminton)]/20 animate-pulse">
                <Info size={14} /> PLEASE BRING YOUR OWN BADMINTON EQUIPMENT.
              </p>
            )}

            {formData.sport === 'Pickleball' && (
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-[var(--color-text)] mb-1 ml-1">Need Paddle Rental?</label>
                <div className="flex gap-2 p-1 bg-[var(--color-surface-offset)] rounded-full border border-[var(--color-border)]">
                  {[false, true].map(val => (
                    <button
                      key={val ? 'Yes' : 'No'}
                      type="button"
                      onClick={() => setFormData({...formData, paddleRental: val})}
                      className={`flex-1 py-1.5 rounded-full text-xs font-bold transition-all ${
                        formData.paddleRental === val 
                        ? 'bg-[var(--color-primary)] text-white shadow-sm' 
                        : 'text-[var(--color-text-muted)] hover:bg-[var(--color-divider)]'
                      }`}
                    >
                      {val ? 'YES' : 'NO'}
                    </button>
                  ))}
                </div>
                
                <AnimatePresence>
                  {formData.paddleRental && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="flex items-center justify-between p-4 bg-[var(--color-surface-2)] rounded-xl border border-[var(--color-divider)] mt-2">
                        <label className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Number of Paddles</label>
                        <div className="flex items-center gap-4">
                          <button 
                            type="button"
                            className="w-10 h-10 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-center hover:border-[var(--color-primary)] text-[var(--color-text)] shadow-sm active:scale-95 transition-all"
                            onClick={() => setFormData({...formData, numberOfPaddles: Math.max(1, formData.numberOfPaddles - 1)})}
                          >
                            <Minus size={18} />
                          </button>
                          <span className="font-black text-xl w-6 text-center text-[var(--color-primary)]">{formData.numberOfPaddles}</span>
                          <button 
                            type="button"
                            className="w-10 h-10 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-center hover:border-[var(--color-primary)] text-[var(--color-text)] shadow-sm active:scale-95 transition-all"
                            onClick={() => setFormData({...formData, numberOfPaddles: Math.min(4, formData.numberOfPaddles + 1)})}
                          >
                            <Plus size={18} />
                          </button>
                        </div>
                      </div>
                      <p className="text-[10px] text-[var(--color-text-faint)] mt-2 ml-4">₹25 per paddle per 30-min. 1 ball included.</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <div className="pt-2">
              <label className="block text-sm font-semibold text-[var(--color-text)] mb-3 ml-1">Player Names</label>
              <div className="space-y-2">
                {formData.playerNames.map((name, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input 
                      type="text"
                      maxLength={60}
                      className="input-field"
                      placeholder={`Player ${idx + 1} Name`}
                      value={name}
                      onChange={e => handlePlayerNameChange(idx, e.target.value)}
                      required
                    />
                    {formData.playerNames.length > 1 && (
                      <button 
                        type="button"
                        onClick={() => removePlayer(idx)}
                        className="p-2 text-[var(--color-cancelled)] hover:bg-[var(--color-cancelled-bg)] rounded-lg transition-colors border border-transparent hover:border-[var(--color-cancelled)]/20"
                      >
                        <XCircle size={20} />
                      </button>
                    )}
                  </div>
                ))}
                {formData.playerNames.length < 4 && (
                  <button 
                    type="button"
                    onClick={addPlayer}
                    className="w-full py-2.5 border-2 border-dashed border-[var(--color-border)] text-[var(--color-text-muted)] text-xs font-bold rounded-[var(--radius-lg)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-primary-light)] transition-all flex items-center justify-center gap-2"
                  >
                    <Plus size={16} /> Add Player
                  </button>
                )}
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-sm font-semibold text-[var(--color-text)] mb-3 ml-1">Does your group include any non-Ambrosia residents?</label>
              <div className="flex gap-2 p-1 bg-[var(--color-surface-offset)] rounded-full border border-[var(--color-border)]">
                {[false, true].map(val => (
                  <button
                    key={val ? 'Yes' : 'No'}
                    type="button"
                    onClick={() => setFormData({...formData, hasNonAmbrosia: val})}
                    className={`flex-1 py-2 rounded-full text-xs font-black transition-all ${
                      formData.hasNonAmbrosia === val 
                      ? (val ? 'bg-[var(--color-cancelled)] text-white' : 'bg-[var(--color-primary)] text-white')
                      : 'text-[var(--color-text-muted)] hover:bg-[var(--color-divider)]'
                    }`}
                  >
                    {val ? 'YES' : 'NO'}
                  </button>
                ))}
              </div>
              {formData.hasNonAmbrosia && (
                <div className="mt-3 p-3 bg-amber-50 rounded-xl border border-amber-200 text-[10px] font-bold text-amber-800 flex items-center gap-2 animate-pulse">
                  <AlertCircle size={14} /> ⚠️ NON-AMBROSIA RATE APPLIES: ₹200 PER 30 MIN SLOT
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Cost Summary & Actions */}
        <div className="space-y-4">
          <div className="bg-[var(--color-primary-light)] rounded-2xl p-6 border border-[var(--color-primary-border)] shadow-[var(--shadow-sm)]">
            <h4 className="text-xs font-black text-[var(--color-primary)] uppercase mb-4 tracking-widest flex items-center gap-2">
              <CreditCard size={18} /> Cost Summary
            </h4>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-[var(--color-text-muted)] font-medium">Court Charge</span>
                <span className="font-bold text-[var(--color-text)]">₹{costs.courtCharge}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[var(--color-text-muted)] font-medium">Paddle Rental</span>
                <span className="font-bold text-[var(--color-text)]">₹{costs.paddleCharge}</span>
              </div>
              <div className="pt-3 border-t border-[var(--color-divider)] flex justify-between items-center">
                <span className="text-base font-black text-[var(--color-text)]">Total Payable</span>
                <div className="text-right">
                  <div className="text-2xl font-black text-[var(--color-primary)] tracking-tight">₹{costs.totalAmount}</div>
                  <div className="text-[9px] text-[var(--color-text-muted)] font-bold uppercase">Incl. all facility fees</div>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="p-4 bg-[var(--color-cancelled-bg)] border border-[var(--color-cancelled)]/30 rounded-xl text-[var(--color-cancelled)] text-sm font-bold flex items-center gap-2 shadow-sm"
            >
              <AlertCircle size={18} className="shrink-0" />
              {error}
            </motion.div>
          )}

          <button 
            type="submit"
            disabled={isSubmitting || (availableSlots.length === 0 && formData.bookingDate === todayStr)}
            className="btn-primary w-full text-lg h-[52px] shadow-[var(--shadow-lg)] shadow-[var(--color-primary)]/20"
          >
            {isSubmitting ? "Processing..." : (editingBooking ? "Update Booking" : "Reserve Court")}
          </button>
        </div>
      </div>
    </form>
  );
}
