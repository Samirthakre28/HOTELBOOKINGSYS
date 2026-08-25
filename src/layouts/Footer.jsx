import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ArrowRight, Instagram, Facebook, Award, Check } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <footer className="bg-[#14120F] text-[#FAF8F5] pt-24 pb-12 border-t border-charcoal-800">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        
        {/* Top Tier: Newsletter & Hotel Philosophy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-charcoal-800/80 items-start">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-[9px] uppercase tracking-[0.4em] font-sans font-bold text-gold-400 block">
              Private Dispatch
            </span>
            <h3 className="font-serif text-2xl md:text-3xl font-light text-white tracking-wide">
              The Aurelia Chronicle
            </h3>
            <p className="text-xs text-charcoal-400 font-light leading-relaxed max-w-md">
              Receive seasonal reflections, exclusive residence previews, and invitation-only culinary celebrations from our Riviera estate.
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            {subscribed ? (
              <div className="bg-charcoal-800/60 border border-gold-500/40 p-4 rounded text-xs text-gold-300 flex items-center gap-3">
                <Check className="w-4 h-4 text-gold-400 shrink-0" />
                <span>Thank you. Your invitation to The Aurelia Chronicle has been recorded.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address..."
                    required
                    className="w-full bg-[#1C1914] border border-charcoal-700/80 px-4 py-3.5 text-xs text-white placeholder-charcoal-500 focus:outline-none focus:border-gold-500 transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-gold-500 hover:bg-gold-400 text-charcoal-900 px-8 py-3.5 text-xs uppercase font-bold tracking-widest transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0"
                >
                  <span>Subscribe</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
            <p className="text-[10px] text-charcoal-500 mt-2 font-light">
              We respect your tranquility. Unsubscribe at any time.
            </p>
          </div>
        </div>

        {/* Middle Tier: Brand & Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 py-16 border-b border-charcoal-800/80">
          
          {/* Brand Info */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block group">
              <span className="font-serif text-2xl font-light uppercase tracking-[0.3em] text-white block group-hover:text-gold-300 transition-colors">
                AURELIA
              </span>
              <span className="text-[9px] tracking-[0.45em] font-sans text-gold-400 uppercase font-medium block -mt-0.5">
                GRAND HOTEL & SPA
              </span>
            </Link>
            <p className="text-xs text-charcoal-400 font-light leading-relaxed max-w-sm">
              Perched atop the legendary clifftops of the French Riviera, Aurelia Grand presents an ethereal sanctuary of understated luxury, Michelin gastronomy, and bespoke oceanfront living.
            </p>
            <div className="flex items-center gap-4 text-charcoal-400 pt-2">
              <span className="text-[10px] uppercase tracking-widest text-gold-500/80 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                Forbes 5-Star Certified
              </span>
              <span className="text-[10px] uppercase tracking-widest text-gold-500/80">
                Michelin Guide 2026
              </span>
            </div>
          </div>

          {/* Nav Links: The Estate */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="font-serif text-sm font-semibold uppercase tracking-widest text-gold-400">
              The Estate
            </h4>
            <ul className="space-y-2.5 text-xs text-charcoal-400 font-light">
              <li>
                <Link to="/rooms" className="hover:text-gold-300 transition-colors">
                  Suites & Residences
                </Link>
              </li>
              <li>
                <Link to="/appointments" className="hover:text-gold-300 transition-colors">
                  Curated Experiences
                </Link>
              </li>
              <li>
                <Link to="/appointments" className="hover:text-gold-300 transition-colors">
                  Sanctuary Marine Spa
                </Link>
              </li>
              <li>
                <Link to="/appointments" className="hover:text-gold-300 transition-colors">
                  Michelin Dining
                </Link>
              </li>
              <li>
                <Link to="/booking" className="hover:text-gold-300 transition-colors">
                  Direct Reservations
                </Link>
              </li>
            </ul>
          </div>

          {/* Nav Links: Member Sanctuary */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-serif text-sm font-semibold uppercase tracking-widest text-gold-400">
              Private Portal
            </h4>
            <ul className="space-y-2.5 text-xs text-charcoal-400 font-light">
              <li>
                <Link to="/dashboard" className="hover:text-gold-300 transition-colors">
                  Member Dashboard
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-gold-300 transition-colors">
                  Active Reservations
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-gold-300 transition-colors">
                  Spa Appointments
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-gold-300 transition-colors">
                  Member Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-gold-300 transition-colors">
                  Join Private Registry
                </Link>
              </li>
            </ul>
          </div>

          {/* Concierge Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-serif text-sm font-semibold uppercase tracking-widest text-gold-400">
              Concierge Desk
            </h4>
            <ul className="space-y-3 text-xs text-charcoal-400 font-light">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                <span>124 Boulevard de la Croisette, 06400 Cannes, French Riviera, France</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-gold-400 shrink-0" />
                <span>+33 (0)4 93 38 00 00</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-gold-400 shrink-0" />
                <span>concierge@aurelia-grand.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Tier: Copyright & Legal */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-charcoal-500 font-light">
          <p>© {new Date().getFullYear()} Aurelia Grand Hotel & Spa. All rights reserved.</p>
          <div className="flex items-center space-x-6">
            <span className="hover:text-gold-400 transition-colors cursor-pointer">Privacy Charter</span>
            <span className="hover:text-gold-400 transition-colors cursor-pointer">Terms of Stay</span>
            <span className="hover:text-gold-400 transition-colors cursor-pointer">Accessibility</span>
            <span className="hover:text-gold-400 transition-colors cursor-pointer">Hotel Safety & Discretion</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
