/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { X, ShieldCheck, FileText } from 'lucide-react';

interface Props {
  type: 'terms' | 'privacy';
  onClose: () => void;
}

export default function LegalModal({ type, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-text/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-surface w-full max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-[var(--border)]"
      >
        <header className="p-6 border-b border-[var(--border)] flex justify-between items-center bg-surface sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 text-primary rounded-xl">
              {type === 'terms' ? <FileText size={24} /> : <ShieldCheck size={24} />}
            </div>
            <h2 className="text-xl font-black text-text capitalize">
              {type === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'}
            </h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-bg rounded-full transition-colors">
            <X size={24} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-8 prose prose-sm max-w-none text-text-muted">
          {type === 'terms' ? (
            <div className="space-y-6">
              <section>
                <h3 className="text-lg font-bold text-text mb-2">1. Admission & Eligibility</h3>
                <p>Court usage is strictly limited to verified residents of Dosti Ambrosia. Residents must be able to prove residency if requested by the Security or Management Committee.</p>
              </section>
              <section>
                <h3 className="text-lg font-bold text-text mb-2">2. Booking & Payment</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Payment must be made strictly via UPI. Details will be provided via WhatsApp after reservation.</li>
                  <li>A screenshot of the successful transaction must be shared with the Admin to confirm the slot.</li>
                  <li>Slots are held for 15 minutes pending payment verification.</li>
                </ul>
              </section>
              <section>
                <h3 className="text-lg font-bold text-text mb-2">3. Cancellations & Conduct</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Confirmed bookings are non-refundable.</li>
                  <li>Non-marking sports shoes are mandatory to protect the court surface.</li>
                  <li>Inappropriate behavior or damage to assets will result in immediate suspension of facility access.</li>
                </ul>
              </section>
              <section>
                <h3 className="text-lg font-bold text-text mb-2">4. Liability Waiver</h3>
                <p>The Management Committee and Society are not liable for any injuries, accidents, or loss of personal property occurring within the sports facilities. Usage is at the resident’s own risk.</p>
              </section>
            </div>
          ) : (
            <div className="space-y-6">
              <section>
                <h3 className="text-lg font-bold text-text mb-2">1. Information We Collect</h3>
                <p>We collect minimal personal information including Name, Flat Number, and Mobile Number for the sole purpose of booking management and residency verification.</p>
              </section>
              <section>
                <h3 className="text-lg font-bold text-text mb-2">2. How We Use Information</h3>
                <p>Your data is used to coordinate UPI payments via WhatsApp, verify eligibility, and notify you of maintainence-related schedule changes.</p>
              </section>
              <section>
                <h3 className="text-lg font-bold text-text mb-2">3. Data Security</h3>
                <p>We do not share your data with any external commercial third parties. Access is restricted to the Society Management and the appointed Court Admin.</p>
              </section>
              <section>
                <h3 className="text-lg font-bold text-text mb-2">4. User Rights</h3>
                <p>Residents have the right to view their booking history and request deletion of their records from the system once their residency ends or upon request to the Committee.</p>
              </section>
            </div>
          )}
        </div>

        <footer className="p-4 border-t border-[var(--border)] bg-bg text-center">
          <button 
            onClick={onClose}
            className="px-8 py-2 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover transition-colors"
          >
            I Understand
          </button>
        </footer>
      </motion.div>
    </div>
  );
}
