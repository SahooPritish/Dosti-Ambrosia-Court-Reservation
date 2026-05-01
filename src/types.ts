/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Sport = 'Pickleball' | 'Badminton';
export type BookingStatus = 'Pending Payment' | 'Confirmed' | 'Cancelled';
export type PaymentMode = '' | 'UPI' | 'Cash';

export interface Booking {
  id: string;
  residentName: string;
  flatNumber: string;
  sport: Sport;
  bookingDate: string;
  startTime: string;
  endTime: string;
  duration: 30 | 60;
  playerNames: string[];
  hasNonAmbrosia: boolean;
  mobileNumber: string;
  paddleRental: boolean;
  numberOfPaddles: number;
  courtCharge: number;
  paddleRentalCharge: number;
  totalAmount: number;
  paymentMode: PaymentMode;
  status: BookingStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type TabType = 'book' | 'my-bookings' | 'schedule';
