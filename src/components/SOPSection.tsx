/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FileText, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function SOPSection() {
  const [isOpen, setIsOpen] = useState(false);

  const rules = [
    "Court bookings are strictly reserved for active Dosti Ambrosia residents only.",
    "Court charges: ₹100/30 min. Groups with non-Ambrosia guests are charged ₹200/30 min.",
    "Operating Hours - Weekday: 7-9 AM & 6-10 PM | Weekend: 7 AM-1 PM & 5-11 PM.",
    "Payment must be made via UPI or Cash to the Court Manager. Brand specific options (GPay/PhonePe/Paytm) are at user's choice.",
    "UPI details will be shared via WhatsApp. You must share a payment screenshot back to confirm.",
    "Bookings are confirmed only after full payment verification by the Admin.",
    "Paddle rental (Pickleball): ₹25 per paddle per 30-min session. 1 ball included with rentals.",
    "All bookings are non-refundable and non-transferable once confirmed.",
    "Non-marking sports footwear is mandatory on the court surface.",
    "Vacate the court immediately after your allotted time to avoid penalty charges.",
    "Children under 5 must have adult supervision; No food or smoking on court.",
    "Management Committee reserves the right to cancel bookings for maintenance or safety."
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 pb-8 no-print">
      <div className="bg-surface border border-[var(--border)] rounded-2xl overflow-hidden shadow-sm">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-6 py-4 flex items-center justify-between text-primary hover:bg-bg transition-colors"
        >
          <div className="flex items-center gap-3">
            <FileText size={20} />
            <h3 className="font-extrabold text-sm uppercase tracking-widest">📋 Court Rules & SOP</h3>
          </div>
          {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="px-6 pb-6 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                  {rules.map((rule, idx) => (
                    <div key={idx} className="flex gap-3 items-start">
                      <div className="mt-1 shrink-0 bg-primary/10 p-0.5 rounded text-primary">
                        <CheckCircle size={12} />
                      </div>
                      <p className="text-xs font-medium text-text-muted leading-relaxed">
                        {rule}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
