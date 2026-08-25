import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, HelpCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen pt-[73px] bg-charcoal-50 flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white border border-charcoal-200/50 rounded-lg p-8 md:p-12 shadow-sm relative overflow-hidden">
        {/* Top Gold Border Accent */}
        <div className="h-1 bg-gold-500 absolute top-0 left-0 w-full" />
        
        <Compass className="w-16 h-16 text-gold-500 mx-auto mb-6 animate-pulse" />
        
        <span className="text-[10px] tracking-[0.3em] font-sans uppercase font-bold text-gold-500 block mb-2 font-bold">404 - Corridor Not Found</span>
        <h2 className="font-serif text-3xl font-light text-charcoal-900 mb-4">Sanctuary Lost</h2>
        
        <p className="text-sm text-charcoal-500 leading-relaxed mb-10 max-w-xs mx-auto">
          The sanctuary corridor you are searching for is private, fully occupied, or does not exist.
        </p>

        <Link
          to="/"
          className="w-full inline-block bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white font-sans text-xs uppercase tracking-widest font-bold py-4 transition-all duration-300 border border-charcoal-900 hover:border-gold-500 shadow-md"
        >
          Return to Grand Lobby
        </Link>

        <div className="mt-8 flex justify-center items-center gap-1 text-[10px] text-charcoal-400">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Need assistance? Contact concierge</span>
        </div>
      </div>
    </div>
  );
}
