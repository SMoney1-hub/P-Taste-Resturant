import React, { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { DEMO_IMAGES } from '../../config/constants';
import { usePlatform } from '../../contexts/PlatformContext';
import { SafeImage } from '../../components/common/SafeImage';

export function ContactPage() {
  const { activeRestaurant, createSupportTicket } = usePlatform();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);

  const waPhone = activeRestaurant.phone.replace(/^0/, '234').replace(/\D/g, '');
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${activeRestaurant.name} ${activeRestaurant.address}`
  )}`;

  const handleCopyAddress = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(activeRestaurant.address).catch(() => {});
    }
    setCopiedAddr(true);
    window.setTimeout(() => setCopiedAddr(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    createSupportTicket({
      restaurantId: activeRestaurant.id,
      createdByUid: 'customer-inquiry',
      createdByName: `${name.trim()} (${email.trim()})`,
      subject: `Customer Message from ${name.trim()}`,
      message: message.trim(),
      priority: 'normal',
    });
    setName('');
    setEmail('');
    setMessage('');
    setSent(true);
    window.setTimeout(() => setSent(false), 4000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16">
      {/* Crimson "Contact Us" Hero Banner */}
      <div
        className="relative overflow-hidden rounded-3xl px-5 py-6 sm:px-10 sm:py-8 grid grid-cols-12 items-center shadow-lg shadow-red-950/15"
        style={{ background: 'linear-gradient(115deg, #b9090b 0%, #8c0202 65%, #5c0000 100%)' }}
      >
        <div className="col-span-7 sm:col-span-8 z-10">
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white leading-tight">
            Contact Us
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-white/90">
            We'd love to hear from you!
          </p>
          <svg className="w-28 sm:w-36 h-3 mt-1" viewBox="0 0 180 14" fill="none" aria-hidden="true">
            <path d="M4 11 Q 85 2 176 6" stroke="#facc15" strokeWidth="4.5" strokeLinecap="round" />
          </svg>
        </div>
        <div className="col-span-5 sm:col-span-4 flex justify-end">
          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white/90 overflow-hidden shadow-xl bg-slate-100">
            <SafeImage
              src={DEMO_IMAGES.jollofChicken}
              alt="P-Taste Jollof rice"
              fallbackLabel="P-Taste"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* 2x2 Quick Action Cards */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
        <a
          href={`tel:${activeRestaurant.phone}`}
          className="bg-slate-50 hover:bg-red-50/60 border border-slate-100 rounded-2xl p-4 flex items-start gap-3 transition-colors"
        >
          <Phone className="h-5 w-5 text-[#b9090b] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-display font-bold text-sm text-slate-900">Call Us</p>
            <p className="text-xs font-mono tabular-nums text-slate-700 mt-0.5 truncate">
              {activeRestaurant.phone}
            </p>
          </div>
        </a>

        <button
          type="button"
          onClick={handleCopyAddress}
          className="bg-slate-50 hover:bg-red-50/60 border border-slate-100 rounded-2xl p-4 flex items-start gap-3 text-left transition-colors"
        >
          <MapPin className="h-5 w-5 text-[#b9090b] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-display font-bold text-sm text-slate-900">
              {copiedAddr ? 'Address Copied!' : 'Visit Us'}
            </p>
            <p className="text-xs text-slate-600 mt-0.5 leading-snug">
              {activeRestaurant.address}
            </p>
          </div>
        </button>

        <a
          href={`https://wa.me/${waPhone}?text=${encodeURIComponent('Hello P-Taste Restaurant, I would like to make an inquiry.')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-slate-50 hover:bg-emerald-50/60 border border-slate-100 rounded-2xl p-4 flex items-start gap-3 transition-colors"
        >
          <MessageCircle className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-display font-bold text-sm text-slate-900">WhatsApp</p>
            <p className="text-xs text-slate-600 mt-0.5">Chat with us</p>
          </div>
        </a>

        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-start gap-3">
          <Clock className="h-5 w-5 text-[#b9090b] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-display font-bold text-sm text-slate-900">Opening Hours</p>
            <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 leading-snug">
              {activeRestaurant.openingHoursNote}
            </p>
          </div>
        </div>
      </div>

      {/* Send Us a Message Form */}
      <form onSubmit={handleSubmit} className="mt-7 bg-white border border-slate-100 rounded-3xl p-5 sm:p-7 shadow-[0_6px_24px_rgba(15,23,42,0.05)] space-y-4">
        <div>
          <h2 className="font-display font-extrabold text-xl text-slate-900">Send Us a Message</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Have a question, suggestion or complaint? Send us a message and we'll get back to you.
          </p>
        </div>

        <div>
          <label htmlFor="contact-name" className="block text-xs font-bold text-slate-800">
            Full Name <span className="text-[#b9090b]">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            required
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#b9090b]/25"
          />
        </div>

        <div>
          <label htmlFor="contact-email" className="block text-xs font-bold text-slate-800">
            Email Address <span className="text-[#b9090b]">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            required
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#b9090b]/25"
          />
        </div>

        <div>
          <label htmlFor="contact-msg" className="block text-xs font-bold text-slate-800">
            Message <span className="text-[#b9090b]">*</span>
          </label>
          <textarea
            id="contact-msg"
            rows={4}
            required
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#b9090b]/25"
          />
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#b9090b] hover:bg-[#990707] text-white text-sm font-bold shadow-md shadow-red-900/20 transition-colors"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          Send Message
        </button>

        {sent && (
          <p className="text-xs text-emerald-700 font-semibold text-center">
            Message sent! We received it in the P-Taste inbox.
          </p>
        )}
      </form>

      {/* Location Map Card */}
      <div className="mt-6 rounded-3xl overflow-hidden border border-slate-200 bg-[#edf2e8] relative">
        <div
          className="h-48 sm:h-56 relative flex items-center justify-center p-4"
          style={{
            backgroundImage:
              'linear-gradient(28deg, rgba(255,255,255,0.65) 14%, transparent 14%, transparent 16%, rgba(255,255,255,0.65) 16%, rgba(255,255,255,0.65) 18%, transparent 18%), linear-gradient(118deg, rgba(255,255,255,0.6) 28%, transparent 28%, transparent 30%, rgba(255,255,255,0.6) 30%, rgba(255,255,255,0.6) 33%, transparent 33%), radial-gradient(circle at 22% 72%, #d9ead3 0%, #d9ead3 18%, transparent 19%), radial-gradient(circle at 80% 24%, #dbeafe 0%, #dbeafe 14%, transparent 15%)',
          }}
        >
          <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-lg border border-slate-200">
            <MapPin className="h-6 w-6 text-[#b9090b] fill-[#b9090b]/15 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-display font-extrabold text-sm text-slate-900">{activeRestaurant.name}</p>
              <p className="text-[11px] text-slate-500">Ikole-Ekiti, Ekiti State</p>
            </div>
          </div>
        </div>
        <div className="bg-white px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopyAddress}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#b9090b]"
          >
            {copiedAddr ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedAddr ? 'Copied!' : 'Copy Address'}
          </button>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b9090b] hover:underline"
          >
            Open in Google Maps
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
