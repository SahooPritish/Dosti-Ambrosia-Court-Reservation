/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Booking } from './types';

export const ADMIN_PIN = "1234";

export const WEEKDAY_WINDOWS: [string, string][] = [
  ['07:00', '09:00'],
  ['18:00', '22:00']
];

export const WEEKEND_WINDOWS: [string, string][] = [
  ['07:00', '13:00'],
  ['17:00', '23:00']
];

export const COURT_RATE_AMBROSIA = 100;
export const COURT_RATE_NON_AMBROSIA = 200;
export const PADDLE_RATE_PER_SLOT = 25;

export const getInitialBookings = (): Booking[] => {
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const now = new Date().toISOString();

  return [
    {
      id: "DA-2026-001",
      residentName: "Aarav Mehta",
      flatNumber: "A-1201",
      sport: "Pickleball",
      bookingDate: today,
      startTime: "18:00",
      endTime: "18:30",
      duration: 30,
      playerNames: ["Aarav Mehta", "Rohan Shah"],
      hasNonAmbrosia: false,
      mobileNumber: "",
      paddleRental: true,
      numberOfPaddles: 2,
      courtCharge: 100,
      paddleRentalCharge: 50,
      totalAmount: 150,
      paymentMode: "UPI",
      status: "Confirmed",
      notes: "",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "DA-2026-002",
      residentName: "Neha Jain",
      flatNumber: "B-904",
      sport: "Badminton",
      bookingDate: today,
      startTime: "18:30",
      endTime: "19:30",
      duration: 60,
      playerNames: ["Neha Jain", "Ishita Jain"],
      hasNonAmbrosia: false,
      mobileNumber: "",
      paddleRental: false,
      numberOfPaddles: 0,
      courtCharge: 200,
      paddleRentalCharge: 0,
      totalAmount: 200,
      paymentMode: "UPI",
      status: "Confirmed",
      notes: "",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "DA-2026-003",
      residentName: "Kunal Patel",
      flatNumber: "C-1103",
      sport: "Pickleball",
      bookingDate: today,
      startTime: "19:30",
      endTime: "20:00",
      duration: 30,
      playerNames: ["Kunal Patel", "Varun Sheth"],
      hasNonAmbrosia: true,
      mobileNumber: "",
      paddleRental: false,
      numberOfPaddles: 0,
      courtCharge: 200,
      paddleRentalCharge: 0,
      totalAmount: 200,
      paymentMode: "",
      status: "Pending Payment",
      notes: "",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "DA-2026-004",
      residentName: "Priya Nair",
      flatNumber: "D-702",
      sport: "Badminton",
      bookingDate: tomorrow,
      startTime: "07:00",
      endTime: "07:30",
      duration: 30,
      playerNames: ["Priya Nair", "Samir Nair"],
      hasNonAmbrosia: false,
      mobileNumber: "",
      paddleRental: false,
      numberOfPaddles: 0,
      courtCharge: 100,
      paddleRentalCharge: 0,
      totalAmount: 100,
      paymentMode: "UPI",
      status: "Confirmed",
      notes: "",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "DA-2026-005",
      residentName: "Ritika Doshi",
      flatNumber: "A-305",
      sport: "Pickleball",
      bookingDate: tomorrow,
      startTime: "07:30",
      endTime: "08:30",
      duration: 60,
      playerNames: ["Ritika Doshi", "Milan Doshi", "Ayesha Kapoor"],
      hasNonAmbrosia: false,
      mobileNumber: "",
      paddleRental: true,
      numberOfPaddles: 3,
      courtCharge: 200,
      paddleRentalCharge: 150,
      totalAmount: 350,
      paymentMode: "",
      status: "Pending Payment",
      notes: "",
      createdAt: now,
      updatedAt: now
    }
  ];
};
