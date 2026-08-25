import React from 'react';
import { Star, MessageSquare, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import AdminLayout from './AdminLayout';
import { mockTestimonials } from '../../services/mockData';

export default function AdminReviews() {
  return (
    <AdminLayout activeTab="reviews">
      <div className="space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-charcoal-200/80">
          <div>
            <span className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold text-gold-600 block mb-1">
              Guest Impressions
            </span>
            <h1 className="font-serif text-2xl md:text-3xl font-bold text-charcoal-900">
              Reviews & Reflections
            </h1>
            <p className="text-xs text-charcoal-500 mt-1">
              Manage curated customer reflections and published testimonials across the estate.
            </p>
          </div>
        </div>

        {/* Featured Testimonials List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mockTestimonials.map((t) => (
            <div key={t.id} className="bg-white border border-charcoal-200/70 rounded-lg p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-gold-500">
                  {[...Array(t.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-gold-500" />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" /> Published
                </span>
              </div>

              <p className="font-serif italic text-charcoal-800 text-sm leading-relaxed">
                "{t.comment}"
              </p>

              <div className="pt-3 border-t border-charcoal-100 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-charcoal-900">{t.name}</h4>
                  <span className="text-[11px] text-charcoal-400">{t.location} • {t.stayType}</span>
                </div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-gold-600 bg-gold-50 px-2 py-1 rounded">
                  Verified Stay
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Notice Info Box */}
        <div className="bg-sand-50 border border-[#E8E2D9] rounded-lg p-6 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
          <div className="text-xs text-charcoal-700 space-y-1">
            <h4 className="font-bold text-charcoal-900">Curated Reflection Protocol</h4>
            <p className="leading-relaxed">
              Customer reviews submitted through concierge check-out surveys are processed and verified against MongoDB booking records before publication on the hotel landing portal.
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
