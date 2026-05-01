/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  X, 
  ShieldAlert, 
  Filter, 
  Trash2, 
  CheckCircle2, 
  Printer, 
  Calendar,
  Clock,
  Download,
  Activity,
  CreditCard,
  Search,
  Edit
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Booking, BookingStatus, PaymentMode, Sport } from '../types';
import { ADMIN_PIN } from '../constants';
import { format12Hour, formatDateDisplay } from '../utils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  bookings: Booking[];
  isAuthed: boolean;
  setAuthed: (val: boolean) => void;
  onUpdate: (id: string, updates: Partial<Booking>) => void;
  onEdit: (booking: Booking) => void;
  onDelete: (id: string) => void;
}

export default function AdminModal({ 
  isOpen, 
  onClose, 
  bookings, 
  isAuthed, 
  setAuthed, 
  onUpdate, 
  onEdit,
  onDelete 
}: Props) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);

  // Filters
  const [filterDate, setFilterDate] = useState('');
  const [filterSport, setFilterSport] = useState<Sport | 'All'>('All');
  const [filterStatus, setFilterStatus] = useState<BookingStatus | 'All'>('All');
  const [searchName, setSearchName] = useState('');
  const [searchFlat, setSearchFlat] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutUntil && Date.now() < lockoutUntil) return;

    if (pin === ADMIN_PIN) {
      setAuthed(true);
      setAttempts(0);
      setError('');
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      if (newAttempts >= 3) {
        const until = Date.now() + 60000;
        setLockoutUntil(until);
        setError("Too many attempts. Please wait 60 seconds.");
        setTimeout(() => {
          setLockoutUntil(null);
          setAttempts(0);
          setError("");
        }, 60000);
      } else {
        setError(`Incorrect PIN. ${3 - newAttempts} attempts remaining.`);
      }
      setPin('');
    }
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      const dateMatch = !filterDate || b.bookingDate === filterDate;
      const sportMatch = filterSport === 'All' || b.sport === filterSport;
      const statusMatch = filterStatus === 'All' || b.status === filterStatus;
      const nameMatch = b.residentName.toLowerCase().includes(searchName.toLowerCase());
      const flatMatch = b.flatNumber.toUpperCase().includes(searchFlat.toUpperCase());
      return dateMatch && sportMatch && statusMatch && nameMatch && flatMatch;
    }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [bookings, filterDate, filterSport, filterStatus, searchName, searchFlat]);

  const summary = useMemo(() => {
    const relevant = filteredBookings;
    const confirmed = relevant.filter(b => b.status === 'Confirmed');
    return {
      total: relevant.length,
      confirmed: confirmed.length,
      pending: relevant.filter(b => b.status === 'Pending Payment').length,
      cancelled: relevant.filter(b => b.status === 'Cancelled').length,
      totalCollected: confirmed.reduce((acc, curr) => acc + curr.totalAmount, 0),
      upi: confirmed.filter(b => b.paymentMode === 'UPI').reduce((acc, curr) => acc + curr.totalAmount, 0),
      cash: confirmed.filter(b => b.paymentMode === 'Cash').reduce((acc, curr) => acc + curr.totalAmount, 0),
    };
  }, [filteredBookings]);

  const handlePrint = () => window.print();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4 no-print">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-text/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <motion.div 
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        className="relative bg-bg w-full max-w-6xl h-full md:h-[90vh] md:rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >
        <header className="p-6 border-b border-[var(--border)] bg-surface flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 text-primary rounded-xl">
              <ShieldAlert size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-text tracking-tight">Court Manager — Admin Panel</h2>
              <p className="text-xs text-text-muted font-bold uppercase tracking-widest">Authorized Access Only</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-bg rounded-full transition-colors"><X size={24} /></button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {!isAuthed ? (
            <div className="max-w-sm mx-auto py-20 text-center">
              <h3 className="text-2xl font-black text-primary mb-2">Enter Admin PIN</h3>
              <p className="text-text-muted text-sm mb-8 font-medium">Please enter the security PIN to access management tools.</p>
              
              <form onSubmit={handleLogin} className="space-y-4">
                <input 
                  type="password"
                  maxLength={4}
                  autoComplete="off"
                  className="w-full h-16 text-center text-3xl font-black tracking-[1em] bg-surface border border-[var(--border)] rounded-2xl outline-none focus:ring-4 focus:ring-primary/20 transition-all"
                  placeholder="••••"
                  value={pin}
                  onChange={e => setPin(e.target.value.replace(/\D/g, ''))}
                  disabled={lockoutUntil !== null}
                />
                {error && <p className="text-error font-bold text-sm animate-pulse">{error}</p>}
                <button 
                  type="submit"
                  disabled={pin.length < 4 || lockoutUntil !== null}
                  className="w-full py-4 bg-primary text-white rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:bg-primary-hover disabled:opacity-50 transition-all"
                >
                  Verify Access
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Daily Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-surface p-4 rounded-2xl border border-[var(--border)] shadow-sm">
                  <p className="text-[10px] font-black text-text-muted uppercase mb-1">Total Collected</p>
                  <p className="text-2xl font-black text-primary group flex items-center gap-2">
                    ₹{summary.totalCollected}
                    <Activity size={16} className="text-success" />
                  </p>
                  <div className="mt-2 flex flex-col gap-1 text-[9px] font-bold">
                    <span className="text-primary flex items-center gap-1">📱 UPI Collected: ₹{summary.upi}</span>
                    <span className="text-success flex items-center gap-1">💵 Cash Collected: ₹{summary.cash}</span>
                  </div>
                </div>
                <div className="bg-surface p-4 rounded-2xl border border-[var(--border)] shadow-sm">
                  <p className="text-[10px] font-black text-text-muted uppercase mb-1">Confirmed</p>
                  <p className="text-2xl font-black text-success">{summary.confirmed}</p>
                  <p className="text-[9px] text-text-muted font-bold mt-1">From {summary.total} total</p>
                </div>
                <div className="bg-surface p-4 rounded-2xl border border-[var(--border)] shadow-sm">
                  <p className="text-[10px] font-black text-text-muted uppercase mb-1">Pending</p>
                  <p className="text-2xl font-black text-warning">{summary.pending}</p>
                </div>
                <div className="bg-surface p-4 rounded-2xl border border-[var(--border)] shadow-sm">
                  <p className="text-[10px] font-black text-text-muted uppercase mb-1">Cancelled</p>
                  <p className="text-2xl font-black text-error">{summary.cancelled}</p>
                </div>
              </div>

              {/* Filters */}
              <div className="bg-surface p-6 rounded-2xl border border-[var(--border)] shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Filter size={18} className="text-primary" />
                  <h3 className="text-sm font-black uppercase tracking-widest text-text">Live Filters</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  <input 
                    type="date" 
                    className="input-field"
                    value={filterDate}
                    onChange={e => setFilterDate(e.target.value)}
                  />
                  <select 
                    className="input-field"
                    value={filterSport}
                    onChange={e => setFilterSport(e.target.value as Sport | 'All')}
                  >
                    <option value="All">All Sports</option>
                    <option value="Pickleball">Pickleball</option>
                    <option value="Badminton">Badminton</option>
                  </select>
                  <select 
                    className="input-field"
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value as BookingStatus | 'All')}
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending Payment">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                  <div className="search-wrapper">
                    <Search className="search-icon" />
                    <input 
                      type="text" 
                      placeholder="Name..."
                      className="input-field"
                      value={searchName}
                      onChange={e => setSearchName(e.target.value)}
                    />
                  </div>
                  <div className="search-wrapper">
                    <Search className="search-icon" />
                    <input 
                      type="text" 
                      placeholder="Flat..."
                      className="input-field uppercase"
                      value={searchFlat}
                      onChange={e => setSearchFlat(e.target.value.toUpperCase())}
                    />
                  </div>
                </div>
                {(filterDate || filterSport !== 'All' || filterStatus !== 'All' || searchName || searchFlat) && (
                  <button 
                    onClick={() => {
                        setFilterDate(''); setFilterSport('All'); setFilterStatus('All'); setSearchName(''); setSearchFlat('');
                    }}
                    className="mt-4 text-[10px] font-black text-primary hover:underline uppercase tracking-widest"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>

              {/* Bookings List */}
              <div className="flex justify-between items-center mb-2 px-2">
                <p className="text-xs font-black text-text-muted uppercase tracking-[0.2em]">Results: {filteredBookings.length}</p>
                <button 
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-text text-bg rounded-lg text-xs font-bold hover:scale-105 transition-all shadow-lg"
                >
                  <Printer size={14} /> Print View
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {filteredBookings.length > 0 ? filteredBookings.map(b => (
                  <div key={b.id} className="bg-surface p-4 rounded-2xl border border-[var(--border)] shadow-sm flex flex-col md:flex-row justify-between gap-4">
                    <div className="flex gap-4">
                      <div className={`w-2 rounded-full ${
                        b.status === 'Confirmed' ? 'bg-success' :
                        b.status === 'Cancelled' ? 'bg-error' : 'bg-warning'
                      }`} />
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-black text-text-muted">{b.id}</span>
                          <span className={`badge text-[9px] ${b.sport === 'Pickleball' ? 'bg-blue/20 text-blue' : 'bg-orange/20 text-orange'}`}>
                            {b.sport}
                          </span>
                        </div>
                        <h4 className="font-extrabold text-lg flex items-center gap-2">
                          {b.residentName} <span className="text-xs text-text-muted">({b.flatNumber})</span>
                        </h4>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted font-medium mt-1">
                          <span className="flex items-center gap-1"><Calendar size={12}/> {formatDateDisplay(b.bookingDate)}</span>
                          <span className="flex items-center gap-1"><Clock size={12}/> {format12Hour(b.startTime)}–{format12Hour(b.endTime)}</span>
                        </div>
                        <p className="text-[10px] text-text-muted mt-2">Players: {b.playerNames.join(', ')}</p>
                      </div>
                    </div>

                    <div className="flex flex-col md:items-end justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-black text-primary">₹{b.totalAmount}</span>
                        <div className="flex gap-1">
                          <select 
                            className={`text-[10px] font-black uppercase tracking-wider rounded px-2 py-1 outline-none border cursor-pointer ${
                              b.status === 'Confirmed' ? 'border-success text-success' :
                              b.status === 'Cancelled' ? 'border-error text-error' : 'border-warning text-warning'
                            }`}
                            value={b.status}
                            onChange={e => onUpdate(b.id, { status: e.target.value as BookingStatus })}
                          >
                            <option value="Pending Payment">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                          
                          {b.status === 'Confirmed' && (
                            <select 
                              className="text-[10px] font-black uppercase tracking-wider rounded px-2 py-1 outline-none border border-primary text-primary bg-primary/5 cursor-pointer"
                              value={b.paymentMode}
                              onChange={e => onUpdate(b.id, { paymentMode: e.target.value as PaymentMode })}
                            >
                              <option value="">Mode</option>
                              <option value="UPI">📱 UPI</option>
                              <option value="Cash">💵 Cash</option>
                            </select>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <button 
                          onClick={() => onEdit(b)}
                          className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                          title="Edit Booking"
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => { if(confirm("Permanently delete this booking?")) onDelete(b.id); }}
                          className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors"
                          title="Delete Permanently"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-10 bg-surface rounded-2xl border-2 border-dashed border-[var(--border)]">
                    <p className="text-text-muted font-bold text-sm">No bookings match your filters.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Print View Markup (Shadow Mirror) */}
      <div className="print-only fixed inset-0 bg-white p-10 z-[100]">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black">Dosti Ambrosia Court Schedule</h1>
          <p className="text-lg font-bold">{filterDate ? formatDateDisplay(filterDate) : "All Scheduled Bookings"}</p>
        </div>
        <table className="w-full border-collapse border border-gray-400">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-400 p-2 text-left text-xs uppercase">ID</th>
              <th className="border border-gray-400 p-2 text-left text-xs uppercase">Resident</th>
              <th className="border border-gray-400 p-2 text-left text-xs uppercase">Flat</th>
              <th className="border border-gray-400 p-2 text-left text-xs uppercase">Time</th>
              <th className="border border-gray-400 p-2 text-left text-xs uppercase">Sport</th>
              <th className="border border-gray-400 p-2 text-left text-xs uppercase">Players</th>
              <th className="border border-gray-400 p-2 text-left text-xs uppercase">Amount</th>
              <th className="border border-gray-400 p-2 text-left text-xs uppercase">Mode</th>
              <th className="border border-gray-400 p-2 text-left text-xs uppercase">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredBookings.map(b => (
              <tr key={b.id}>
                <td className="border border-gray-400 p-2 text-xs">{b.id}</td>
                <td className="border border-gray-400 p-2 text-xs font-bold">{b.residentName}</td>
                <td className="border border-gray-400 p-2 text-xs font-bold">{b.flatNumber}</td>
                <td className="border border-gray-400 p-2 text-xs font-bold">{format12Hour(b.startTime)}–{format12Hour(b.endTime)}</td>
                <td className="border border-gray-400 p-2 text-xs capitalize">{b.sport}</td>
                <td className="border border-gray-400 p-2 text-[10px]">{b.playerNames.join(', ')}</td>
                <td className="border border-gray-400 p-2 text-xs font-bold">₹{b.totalAmount}</td>
                <td className="border border-gray-400 p-2 text-xs">{b.paymentMode || '-'}</td>
                <td className="border border-gray-400 p-2 text-xs font-bold">{b.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-8 grid grid-cols-2 gap-8 text-sm">
          <div className="border border-gray-400 p-4 rounded">
            <h5 className="font-black underline mb-2 uppercase">Financial Summary</h5>
            <p>Total Bookings: {summary.total}</p>
            <p>Total Revenue: ₹{summary.totalCollected}</p>
            <p>UPI Total: ₹{summary.upi}</p>
            <p>Cash Total: ₹{summary.cash}</p>
          </div>
          <div className="border border-gray-400 p-4 rounded flex items-end justify-end italic text-xs">
            Generated on {new Date().toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
}
