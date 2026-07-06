'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Mail, Phone, MessageSquare, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';

interface InquiryFormProps {
  propertyId: number;
}

export default function InquiryForm({ propertyId }: InquiryFormProps) {
  const { user } = useAuth();
  
  // Form states
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('Hi, I am interested in this property. Please contact me with more details.');
  
  // Honeypot field (anti-spam submission bot-trap)
  const [honeypot, setHoneypot] = useState('');
  
  // Submission feedback states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // 1. Double-check honeypot to catch bots
    if (honeypot) {
      setError('Spam submission detected.');
      return;
    }

    if (!name || !email || !phone || !message) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      await api.inquiries.submit({
        propertyId,
        name,
        email,
        phone,
        message,
        honeypot
      });
      setSuccess(true);
      setPhone('');
      setMessage('Hi, I am interested in this property. Please contact me with more details.');
    } catch (err: any) {
      setError(err.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // If user is Owner, prevent inquiry submission
  if (user?.role === 'owner') {
    return (
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
        <h3 className="font-bold text-sm">Listing Management Mode</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          You are logged in as an Owner. Property owners cannot submit inquiry requests.
        </p>
      </div>
    );
  }

  // If user is not logged in, prompt sign-in
  if (!user) {
    return (
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl text-center space-y-4">
        <Mail className="w-8 h-8 text-indigo-500 mx-auto" />
        <div className="space-y-1">
          <h3 className="font-bold text-sm">Contact Property Owner</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Sign in as a Buyer to send verified inquiries directly to the seller.
          </p>
        </div>
        <Link
          href="/login"
          className="block w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl text-center transition-colors"
        >
          Sign In to Inquire
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-5">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <Mail className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
        <h3 className="font-bold text-base">Send Inquiry to Owner</h3>
      </div>

      {success ? (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 rounded-xl space-y-3 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto animate-bounce" />
          <h4 className="font-bold text-sm text-emerald-800 dark:text-emerald-300">Inquiry Sent Successfully!</h4>
          <p className="text-xs text-slate-550 dark:text-slate-400">
            Your contact details have been forwarded to the owner. They will review and reply back to you shortly.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/30 rounded-xl border border-rose-100 dark:border-rose-900">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Honeypot field (hidden for users, catches spam bots) */}
          <input
            type="text"
            name="honeypot"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            autoComplete="off"
          />

          {/* Buyer Name */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Your Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
              required
            />
          </div>

          {/* Buyer Email */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Your Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
              required
            />
          </div>

          {/* Buyer Phone */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="tel"
                placeholder="e.g. +91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all"
                required
              />
            </div>
          </div>

          {/* Message */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Message</label>
            <div className="relative">
              <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500 rounded-xl text-sm transition-all resize-none"
                required
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? 'Sending Lead...' : 'Submit Inquiry'}
          </button>
          
          <div className="flex items-center gap-1 justify-center text-[10px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
            <span>Encrypted broker-free direct connection</span>
          </div>
        </form>
      )}
    </div>
  );
}
