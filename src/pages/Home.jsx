import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Calendar, Users, Compass, Shield, Award, Sparkles, 
  ChevronLeft, ChevronRight, Check, Waves, Coffee, UtensilsCrossed, Car, 
  Loader2, ArrowRight, Star, Clock, MapPin, Wine, HeartHandshake 
} from 'lucide-react';
import { mockTestimonials } from '../services/mockData';
import { getRooms } from '../services/roomService';
import { getServices } from '../services/serviceService';

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Search state with sensible defaults (tomorrow to day-after-tomorrow)
  const getTomorrow = (offset = 1) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().split('T')[0];
  };

  const [checkIn, setCheckIn] = useState(getTomorrow(1));
  const [checkOut, setCheckOut] = useState(getTomorrow(3));
  const [guests, setGuests] = useState('2');

  // Dynamic data states
  const [featuredRooms, setFeaturedRooms] = useState([]);
  const [featuredServices, setFeaturedServices] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingServices, setLoadingServices] = useState(true);

  // Testimonial slider state
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Fetch rooms and services from MongoDB
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const roomsRes = await getRooms();
        setFeaturedRooms(roomsRes.data || []);
      } catch (err) {
        console.error('Could not load featured rooms', err);
      } finally {
        setLoadingRooms(false);
      }

      try {
        const servicesRes = await getServices();
        setFeaturedServices(servicesRes.data || []);
      } catch (err) {
        console.error('Could not load featured services', err);
      } finally {
        setLoadingServices(false);
      }
    };

    fetchHomeData();
  }, []);

  // Handle smooth scroll from navigation
  useEffect(() => {
    if (location.state && location.state.scrollTo) {
      const element = document.getElementById(location.state.scrollTo);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        window.history.replaceState({}, document.title);
      }
    }
  }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate('/rooms', { state: { checkIn, checkOut, guests } });
  };

  const nextTestimonial = () => {
    setActiveTestimonial((prev) => (prev + 1) % mockTestimonials.length);
  };

  const prevTestimonial = () => {
    setActiveTestimonial((prev) => (prev - 1 + mockTestimonials.length) % mockTestimonials.length);
  };

  return (
    <div className="w-full bg-[#FAF8F5]">
      
      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative min-h-[92vh] md:min-h-screen w-full flex flex-col justify-center items-center overflow-hidden">
        {/* Background Photography with Filmic Tint */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2400&q=85" 
            alt="Aurelia Grand French Riviera" 
            className="w-full h-full object-cover brightness-[0.7] transform scale-105 transition-transform duration-10000 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14120F] via-black/20 to-black/40" />
        </div>

        {/* Hero Central Typography */}
        <div className="relative z-10 text-center text-white px-6 max-w-5xl mx-auto pt-24 pb-32 md:pb-24">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-3 mb-6"
          >
            <span className="h-px w-8 bg-gold-400/80" />
            <span className="text-gold-300 font-sans text-[10px] md:text-xs tracking-[0.45em] uppercase font-bold">
              French Riviera • Cap d'Antibes
            </span>
            <span className="h-px w-8 bg-gold-400/80" />
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="font-serif text-4xl sm:text-6xl md:text-8xl font-light tracking-tight leading-[1.05] mb-8"
          >
            Where Every Stay Becomes <br />
            <span className="italic font-normal text-gold-200">A Timeless Memory.</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-white/90 font-sans text-xs md:text-base tracking-wide font-light max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            An ethereal clifftop haven uniting Michelin-starred gastronomy, sea-mineral wellness, and bespoke private sanctuaries overlooking the Mediterranean.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link 
              to="/booking" 
              className="w-full sm:w-auto bg-gold-500 hover:bg-gold-400 text-charcoal-900 px-9 py-4 text-xs font-sans font-bold uppercase tracking-[0.2em] transition-all duration-300 shadow-xl hover:-translate-y-0.5 text-center"
            >
              Reserve Your Stay
            </Link>
            <Link 
              to="/rooms" 
              className="w-full sm:w-auto border border-white/60 hover:border-white hover:bg-white hover:text-charcoal-900 text-white px-9 py-4 text-xs font-sans font-bold uppercase tracking-[0.2em] transition-all duration-300 backdrop-blur-sm hover:-translate-y-0.5 text-center"
            >
              Explore Sanctuaries
            </Link>
          </motion.div>
        </div>

        {/* Floating Reservation Search Bar */}
        <div className="relative z-20 w-full max-w-6xl px-6 md:px-12 -mb-16 md:-mb-14">
          <motion.form 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            onSubmit={handleSearch}
            className="bg-white/98 backdrop-blur-md border border-[#E8E2D9] rounded-lg shadow-[0_15px_40px_rgba(0,0,0,0.08)] p-4 md:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center"
          >
            {/* Check-In */}
            <div className="flex flex-col space-y-1 p-3 rounded hover:bg-sand-50 transition-colors border border-transparent hover:border-[#E8E2D9]/60">
              <label className="text-[9px] uppercase tracking-[0.25em] font-sans font-bold text-charcoal-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gold-500" /> Check-In
              </label>
              <input 
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                required
                className="bg-transparent text-xs font-semibold text-charcoal-900 focus:outline-none cursor-pointer"
              />
            </div>

            {/* Check-Out */}
            <div className="flex flex-col space-y-1 p-3 rounded hover:bg-sand-50 transition-colors border border-transparent hover:border-[#E8E2D9]/60">
              <label className="text-[9px] uppercase tracking-[0.25em] font-sans font-bold text-charcoal-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gold-500" /> Check-Out
              </label>
              <input 
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                required
                className="bg-transparent text-xs font-semibold text-charcoal-900 focus:outline-none cursor-pointer"
              />
            </div>

            {/* Guests */}
            <div className="flex flex-col space-y-1 p-3 rounded hover:bg-sand-50 transition-colors border border-transparent hover:border-[#E8E2D9]/60">
              <label className="text-[9px] uppercase tracking-[0.25em] font-sans font-bold text-charcoal-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-gold-500" /> Guests
              </label>
              <select 
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="bg-transparent text-xs font-semibold text-charcoal-900 focus:outline-none cursor-pointer"
              >
                <option value="1">1 Guest (Solo Sanctuary)</option>
                <option value="2">2 Guests (Couple Suite)</option>
                <option value="3">3 Guests (Deluxe Residence)</option>
                <option value="4">4 Guests (Family Villa)</option>
                <option value="6">6 Guests (Presidential Estate)</option>
              </select>
            </div>

            {/* Submit Action */}
            <button 
              type="submit"
              className="w-full bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white font-sans text-xs uppercase tracking-[0.2em] font-bold py-4 px-6 transition-all duration-300 border border-charcoal-900 hover:border-gold-500 flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <span>Check Availability</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.form>
        </div>
      </section>

      {/* 2. THE PHILOSOPHY / ABOUT SECTION */}
      <section id="about-section" className="pt-36 pb-28 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Editorial Imagery Composition */}
          <div className="lg:col-span-6 relative">
            <div className="img-luxury-container rounded-lg overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80" 
                alt="Aurelia Estate Clifftop Architecture" 
                className="w-full h-[520px] object-cover"
              />
            </div>
            
            {/* Floating Luxury Inset Card */}
            <div className="absolute -bottom-8 -right-4 md:-right-8 bg-white border border-[#E8E2D9] p-6 md:p-8 rounded-lg shadow-xl max-w-xs hidden sm:block">
              <span className="text-[9px] uppercase tracking-[0.3em] font-sans font-bold text-gold-600 block mb-1">
                Heritage & Horizon
              </span>
              <p className="font-serif text-lg text-charcoal-900 italic leading-snug">
                "True luxury is not excess; it is the absolute tranquility of being in perfect harmony."
              </p>
            </div>
          </div>

          {/* Right Column: Narrative Storytelling */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2">
              <span className="w-6 h-px bg-gold-500" />
              <span className="text-[10px] uppercase tracking-[0.35em] font-sans font-bold text-gold-600">
                The Art of Leisure
              </span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl font-light text-charcoal-900 leading-tight">
              An Elevated Haven on the Côte d'Azur
            </h2>

            <p className="text-sm text-charcoal-600 font-light leading-relaxed">
              Carved delicately into the sun-drenched clifftops overlooking the French Riviera, Aurelia Grand is designed for discerning travelers seeking an intimate escape from the ordinary. Here, architecture dissolves into azure horizon, and every moment is choreographed with effortless grace.
            </p>

            <p className="text-sm text-charcoal-600 font-light leading-relaxed">
              From our organic marine spa therapies utilizing deep Mediterranean minerals to our Michelin-starred gastronomic journeys orchestrated by master chefs, every element honors the spirit of French elegance.
            </p>

            {/* Key Statistics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-[#E8E2D9]">
              <div>
                <span className="font-serif text-3xl font-light text-charcoal-900 block">48</span>
                <span className="text-[9px] uppercase tracking-widest font-sans text-charcoal-400 font-bold">Private Suites</span>
              </div>
              <div>
                <span className="font-serif text-3xl font-light text-charcoal-900 block">3★</span>
                <span className="text-[9px] uppercase tracking-widest font-sans text-charcoal-400 font-bold">Michelin Guide</span>
              </div>
              <div>
                <span className="font-serif text-3xl font-light text-charcoal-900 block">1,200m²</span>
                <span className="text-[9px] uppercase tracking-widest font-sans text-charcoal-400 font-bold">Marine Spa</span>
              </div>
              <div>
                <span className="font-serif text-3xl font-light text-charcoal-900 block">24/7</span>
                <span className="text-[9px] uppercase tracking-widest font-sans text-charcoal-400 font-bold">Private Butler</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SANCTUARIES & SUITES SHOWCASE */}
      <section id="rooms-section" className="py-28 bg-[#F4EFE6] border-y border-[#E8E2D9]">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.35em] font-sans font-bold text-gold-600 block">
                Accommodations
              </span>
              <h2 className="font-serif text-3xl md:text-5xl font-light text-charcoal-900">
                Curated Private Sanctuaries
              </h2>
            </div>
            <Link
              to="/rooms"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-bold text-charcoal-900 hover:text-gold-600 transition-colors link-editorial"
            >
              <span>View All 48 Residences</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Suites Grid */}
          {loadingRooms ? (
            <div className="py-20 text-center">
              <Loader2 className="w-10 h-10 text-gold-500 animate-spin mx-auto mb-4" />
              <p className="font-serif text-charcoal-800 text-sm tracking-wider uppercase">Retrieving Sanctuaries...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
              {featuredRooms.slice(0, 3).map((room) => {
                const img = (room.images && room.images.length > 0) 
                  ? room.images[0] 
                  : 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80';

                return (
                  <div 
                    key={room._id}
                    className="bg-white border border-[#E8E2D9] rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group"
                  >
                    <div>
                      {/* Image Frame */}
                      <div className="relative h-64 overflow-hidden img-luxury-container bg-charcoal-100">
                        <img 
                          src={img} 
                          alt={room.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-4 left-4 bg-charcoal-900/90 text-gold-300 text-[9px] uppercase tracking-widest font-bold px-3 py-1 rounded backdrop-blur-xs">
                          {room.roomType || 'Deluxe'} Sanctuary
                        </div>
                        <div className="absolute bottom-4 right-4 bg-white/95 text-charcoal-900 text-xs font-serif font-bold px-3.5 py-1.5 rounded shadow">
                          ₹{room.price} <span className="text-[9px] font-sans font-normal text-charcoal-500">/ Night</span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-7 space-y-3">
                        <div className="flex items-center justify-between text-[11px] text-charcoal-400 font-mono">
                          <span>Max {room.capacity} Guests</span>
                          <span>Oceanfront Balcony</span>
                        </div>

                        <h3 className="font-serif text-2xl font-normal text-charcoal-900 group-hover:text-gold-600 transition-colors">
                          {room.name}
                        </h3>

                        <p className="text-xs text-charcoal-600 font-light line-clamp-2 leading-relaxed">
                          {room.description}
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="p-7 pt-0 grid grid-cols-2 gap-3">
                      <Link
                        to={`/rooms/${room._id}`}
                        className="text-center py-3 text-xs uppercase tracking-widest font-bold border border-charcoal-200 text-charcoal-800 hover:border-charcoal-900 hover:text-charcoal-900 transition-colors"
                      >
                        Details
                      </Link>
                      <Link
                        to="/booking"
                        state={{ roomId: room._id }}
                        className="text-center py-3 text-xs uppercase tracking-widest font-bold bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white transition-colors"
                      >
                        Reserve
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. DINING & GASTRONOMY SECTION */}
      <section id="dining-section" className="py-28 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2">
              <span className="w-6 h-px bg-gold-500" />
              <span className="text-[10px] uppercase tracking-[0.35em] font-sans font-bold text-gold-600">
                Culinary Symphony
              </span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl font-light text-charcoal-900 leading-tight">
              Michelin-Starred Riviera Gastronomy
            </h2>

            <p className="text-sm text-charcoal-600 font-light leading-relaxed">
              Dining at Aurelia Grand is an epicurean pilgrimage. Led by Chef Édouard Laurent, our restaurants present Mediterranean seafood caught daily, organic produce from our estate gardens, and a private cellar curated with over 2,000 vintage French labels.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <Wine className="w-4 h-4 text-gold-600 shrink-0 mt-1" />
                <div>
                  <h4 className="font-serif text-base font-semibold text-charcoal-900">L'Aurelia Restaurant</h4>
                  <p className="text-xs text-charcoal-500 font-light">3 Michelin Stars • Coastal Haute Cuisine & Tasting Menus</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <UtensilsCrossed className="w-4 h-4 text-gold-600 shrink-0 mt-1" />
                <div>
                  <h4 className="font-serif text-base font-semibold text-charcoal-900">Le Ciel Rooftop Bar</h4>
                  <p className="text-xs text-charcoal-500 font-light">Rare Champagnes, bespoke cocktails, and sunset jazz</p>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Link
                to="/appointments"
                state={{ category: 'Dining' }}
                className="inline-flex items-center gap-2 bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white px-8 py-4 text-xs font-sans font-bold uppercase tracking-widest transition-all shadow-md"
              >
                <span>Reserve a Table Experience</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-2 gap-4">
              <div className="img-luxury-container rounded-lg overflow-hidden shadow-lg h-[460px]">
                <img 
                  src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80" 
                  alt="Fine Dining at Aurelia"
                  className="w-full h-full object-cover" 
                />
              </div>
              <div className="space-y-4">
                <div className="img-luxury-container rounded-lg overflow-hidden shadow-lg h-[220px]">
                  <img 
                    src="https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80" 
                    alt="Wine Cellar Collection"
                    className="w-full h-full object-cover" 
                  />
                </div>
                <div className="img-luxury-container rounded-lg overflow-hidden shadow-lg h-[226px]">
                  <img 
                    src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80" 
                    alt="Chef Presentation"
                    className="w-full h-full object-cover" 
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WELLNESS & SPA SANCTUARY */}
      <section id="spa-section" className="py-28 bg-[#14120F] text-white">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            <div className="lg:col-span-6 relative">
              <div className="img-luxury-container rounded-lg overflow-hidden shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80" 
                  alt="Aurelia Marine Wellness Spa" 
                  className="w-full h-[480px] object-cover brightness-[0.9]"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2">
                <span className="w-6 h-px bg-gold-400" />
                <span className="text-[10px] uppercase tracking-[0.35em] font-sans font-bold text-gold-400">
                  Holistic Vitality
                </span>
              </div>

              <h2 className="font-serif text-3xl sm:text-5xl font-light text-white leading-tight">
                The Sanctuary Marine Spa
              </h2>

              <p className="text-sm text-charcoal-300 font-light leading-relaxed">
                Step into a world of profound serenity. Drawing upon the curative virtues of the Mediterranean, our wellness rituals integrate hydrotherapy pools, oxygen facial treatments, and rhythmic sound healing.
              </p>

              <div className="grid grid-cols-2 gap-6 pt-4 text-xs text-charcoal-300">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>Marine Mineral Baths</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Waves className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>Thermal Clifftop Plunges</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <HeartHandshake className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>Bespoke Organic Oils</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>Private VIP Treatment Suites</span>
                </div>
              </div>

              <div className="pt-6">
                <Link
                  to="/appointments"
                  state={{ category: 'Spa' }}
                  className="inline-flex items-center gap-2 bg-gold-500 hover:bg-gold-400 text-charcoal-900 px-8 py-4 text-xs font-sans font-bold uppercase tracking-widest transition-all"
                >
                  <span>Discover Wellness Treatments</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. GUEST REFLECTIONS (TESTIMONIALS) */}
      <section className="py-28 px-6 md:px-12 max-w-5xl mx-auto text-center">
        <span className="text-[10px] uppercase tracking-[0.35em] font-sans font-bold text-gold-600 block mb-3">
          Guest Impressions
        </span>
        <h2 className="font-serif text-3xl md:text-4xl font-light text-charcoal-900 mb-12">
          Reflections of Grandeur
        </h2>

        <div className="relative min-h-[220px] flex items-center justify-center">
          <div className="max-w-3xl space-y-6">
            <p className="font-serif text-xl sm:text-2xl md:text-3xl font-light italic text-charcoal-800 leading-relaxed">
              "{mockTestimonials[activeTestimonial].comment}"
            </p>
            
            <div className="space-y-1">
              <p className="font-sans text-xs uppercase tracking-widest font-bold text-charcoal-900">
                {mockTestimonials[activeTestimonial].name}
              </p>
              <p className="text-[11px] text-charcoal-400">
                {mockTestimonials[activeTestimonial].location} • {mockTestimonials[activeTestimonial].stayType}
              </p>
            </div>
          </div>
        </div>

        {/* Carousel Controls */}
        <div className="flex items-center justify-center space-x-6 mt-8">
          <button
            onClick={prevTestimonial}
            className="w-10 h-10 rounded-full border border-[#E8E2D9] flex items-center justify-center text-charcoal-700 hover:border-charcoal-900 hover:text-charcoal-900 transition-colors cursor-pointer"
            aria-label="Previous testimonial"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <span className="text-xs text-charcoal-400 font-mono">
            {activeTestimonial + 1} / {mockTestimonials.length}
          </span>

          <button
            onClick={nextTestimonial}
            className="w-10 h-10 rounded-full border border-[#E8E2D9] flex items-center justify-center text-charcoal-700 hover:border-charcoal-900 hover:text-charcoal-900 transition-colors cursor-pointer"
            aria-label="Next testimonial"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

    </div>
  );
}
