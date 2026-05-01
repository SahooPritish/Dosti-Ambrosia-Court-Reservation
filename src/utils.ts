/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WEEKDAY_WINDOWS, WEEKEND_WINDOWS } from './constants';

export const isWeekend = (dateStr: string): boolean => {
  const d = new Date(dateStr);
  const day = d.getDay();
  return day === 0 || day === 6; // 0=Sunday, 6=Saturday
};

export const addMinutes = (timeStr: string, mins: number): string => {
  const [h, m] = timeStr.split(':').map(Number);
  const totalMins = h * 60 + m + mins;
  const newH = Math.floor(totalMins / 60);
  const newM = totalMins % 60;
  return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
};

export const format12Hour = (timeStr: string): string => {
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 || 12;
  return `${displayH}:${String(m).padStart(2, '0')} ${ampm}`;
};

export const getValidSlots = (dateStr: string): string[] => {
  const windows = isWeekend(dateStr) ? WEEKEND_WINDOWS : WEEKDAY_WINDOWS;
  const slots: string[] = [];

  windows.forEach(([start, end]) => {
    let t = start;
    while (t < end) {
      slots.push(t);
      t = addMinutes(t, 30);
    }
  });

  return slots;
};

export const validateSlotBoundary = (startTime: string, duration: number, dateStr: string): boolean => {
  const windows = isWeekend(dateStr) ? WEEKEND_WINDOWS : WEEKDAY_WINDOWS;
  const endTime = addMinutes(startTime, duration);
  
  const window = windows.find(([start, end]) => startTime >= start && startTime < end);
  if (!window) return false;
  
  return endTime <= window[1];
};

export const generateBookingId = (counter: number): string => {
  return `DA-2026-${String(counter).padStart(3, '0')}`;
};

export const formatDateDisplay = (dateStr: string): string => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

export const isValidId = (id: string): boolean => /^[a-zA-Z0-9_\-]+$/.test(id);

export const canModifyBooking = (bookingDate: string, startTime: string): boolean => {
  const bookingStart = new Date(`${bookingDate}T${startTime}:00`);
  const now = new Date();
  const diffMs = bookingStart.getTime() - now.getTime();
  return diffMs > 2 * 60 * 60 * 1000; // 2 hours
};
