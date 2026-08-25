import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Users, BedDouble, Compass, Maximize2, Check, 
  ArrowLeft, Calendar, Info, ShieldCheck, Heart, Loader2, 
  AlertCircle, RefreshCw, CheckCircle2, AlertTriangle, ArrowRight, Sparkles 
} from 'lucide-react';
import { getRoomById } from '../services/roomService';
import { checkAvailability } from '../services/bookingService';
import { useAuth } from '../context/AuthContext';

export default function RoomDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { authenticated } = useAuth();

  // Data states
  const [room, setRoom] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Gallery & Form states
  const [activeImage, setActiveImage] = useState('');
  
  const getTomorrow = (offset = 1) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().split('T')[0];
  };

  const [checkIn, setCheckIn] = useState(location.state?.checkIn || getTomorrow(1));
  const [checkOut, setCheckOut] = useState(location.state?.checkOut || getTomorrow(3));
  const [guests, setGuests] = useState(location.state?.guests || '2');
  const [nights, setNights] = useState(0);
  const [breakdown, setBreakdown] = useState(null);

  // Real-time Availability state
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [isAvailable, setIsAvailable] = useState(null);
  const [availabilityMessage, setAvailabilityMessage] = useState('');

  // Fetch room data by ID
  const fetchRoom = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getRoomById(id);
      if (response && response.data) {
        setRoom(response.data);
        const images = response.data.images || [];
        setActiveImage(images.length > 0 ? images[0] : 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80');
      } else {
        setError('Suite not found in the records.');
      }
    } catch (err) {
      setError(err.message || 'Suite not found or server is unreachable.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    if (id) {
      fetchRoom();
    }
  }, [id]);

  // Calculate nights, prices, and check real-time availability when dates change
  useEffect(() => {
    if (room && checkIn && checkOut) {
      const d1 = new Date(checkIn);
      const d2 = new Date(checkOut);
      
      if (d2 > d1) {
        const diffTime = Math.abs(d2 - d1);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        setNights(diffDays);

        const roomTotal = room.price * diffDays;

        setBreakdown({
          subtotal: roomTotal,
          resortFee: 0,
          tax: 0,
          total: roomTotal
        });

        // Trigger real-time availability API
        const verifyAvailability = async () => {
          setIsCheckingAvailability(true);
          try {
            const res = await checkAvailability(room._id || room.id, checkIn, checkOut);
            setIsAvailable(res.available);
            setAvailabilityMessage(res.message);
          } catch (err) {
            setIsAvailable(false);
            setAvailabilityMessage(err.message || 'Unable to verify availability');
          } finally {
            setIsCheckingAvailability(false);
          }
        };

        verifyAvailability();
      } else {
        setNights(0);
        setBreakdown(null);
        setIsAvailable(null);
        setAvailabilityMessage('Check-out date must be after check-in date');
      }
    }
  }, [checkIn, checkOut, room]);

  const handleBookingRedirect = () => {
    navigate('/booking', {
      state: {
        roomId: room._id || room.id,
        checkIn,
        checkOut,
        guests,
        totalNights: nights,
        pricing: breakdown
      }
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-[73px] bg-[#FAF8F5] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-gold-500 animate-spin mb-4" />
        <p className="font-serif text-charcoal-800 text-sm tracking-wider uppercase">Loading Residence Details...</p>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="min-h-screen pt-[73px] bg-[#FAF8F5] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E8E2D9] rounded-lg p-8 max-w-md w-full text-center shadow-sm">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="font-serif text-2xl text-charcoal-900 mb-2">Sanctuary Not Found</h2>
          <p className="text-xs text-charcoal-500 mb-6">{error || 'The requested suite does not exist in our catalog.'}</p>
          <div className="flex justify-center gap-4">
            <button
              onClick={fetchRoom}
              className="inline-flex items-center gap-2 bg-charcoal-900 text-white px-5 py-2.5 text-xs uppercase tracking-widest font-bold"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
            <Link
              to="/rooms"
              className="bg-gold-500 text-charcoal-900 px-5 py-2.5 text-xs uppercase tracking-widest font-bold inline-block"
            >
              Browse All Suites
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const images = (room.images && room.images.length > 0) ? room.images : [activeImage];
  const roomType = room.roomType || room.type || 'Deluxe';

  return (
    <div className="w-full pt-[73px] bg-[#FAF8F5]">
      
      {/* Top Navigation Strip */}
      <div className="bg-white border-b border-[#E8E2D9] py-4">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
          <Link
            to="/rooms"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-charcoal-600 hover:text-gold-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Suites Collection</span>
          </Link>
          <span className="text-[10px] uppercase tracking-widest text-gold-600 font-bold">
            {roomType} Residence • Aurelia Grand
          </span>
        </div>
      </div>

      {/* Main Details Body */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Gallery & Story */}
          <div className="lg:col-span-7 space-y-10">
            
            {/* Gallery Component */}
            <div className="space-y-4">
              <div className="relative h-[420px] md:h-[500px] rounded-lg overflow-hidden img-luxury-container bg-charcoal-100 shadow-sm border border-[#E8E2D9]">
                <img 
                  src={activeImage} 
                  alt={room.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 bg-charcoal-900/90 text-gold-300 text-[9px] uppercase tracking-widest font-bold px-3 py-1 rounded backdrop-blur-xs">
                  {roomType} Collection
                </div>
              </div>

              {/* Thumbnails Strip */}
              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(img)}
                      className={`relative w-24 h-20 rounded overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                        activeImage === img ? 'border-gold-500 ring-2 ring-gold-400/30' : 'border-[#E8E2D9] opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Room Heading & Story */}
            <div className="space-y-4 border-b border-[#E8E2D9] pb-8">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold text-gold-600">
                  {roomType} Sanctuary
                </span>
                <span className="text-xs text-charcoal-400 font-mono">
                  Room Ref: #{room._id?.slice(-6).toUpperCase()}
                </span>
              </div>

              <h1 className="font-serif text-3xl md:text-5xl font-light text-charcoal-900">
                {room.name}
              </h1>

              <p className="text-sm text-charcoal-600 font-light leading-relaxed">
                {room.description}
              </p>
            </div>

            {/* Architectural Specifications Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-white border border-[#E8E2D9] rounded-lg text-xs text-charcoal-700">
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4 text-gold-500 shrink-0" />
                <div>
                  <span className="text-[9px] uppercase font-bold text-charcoal-400 block">Capacity</span>
                  <span className="font-semibold">{room.capacity} Guests</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <BedDouble className="w-4 h-4 text-gold-500 shrink-0" />
                <div>
                  <span className="text-[9px] uppercase font-bold text-charcoal-400 block">Bed Configuration</span>
                  <span className="font-semibold">King Size Bed</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Maximize2 className="w-4 h-4 text-gold-500 shrink-0" />
                <div>
                  <span className="text-[9px] uppercase font-bold text-charcoal-400 block">Living Space</span>
                  <span className="font-semibold">85 m² / 915 ft²</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Compass className="w-4 h-4 text-gold-500 shrink-0" />
                <div>
                  <span className="text-[9px] uppercase font-bold text-charcoal-400 block">Aspect</span>
                  <span className="font-semibold">Ocean Panorama</span>
                </div>
              </div>
            </div>

            {/* Curated Sanctuary Amenities */}
            <div className="space-y-4">
              <h3 className="font-serif text-2xl font-normal text-charcoal-900">
                Residence Appointments & Amenities
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(room.amenities && room.amenities.length > 0 ? room.amenities : [
                  'Private Heated Plunge Pool',
                  'Oceanfront Marble Terrace',
                  'Bespoke Acqua di Parma Toiletries',
                  '24/7 Dedicated Butler Service',
                  'High-Speed Satellite Wi-Fi',
                  'In-Suite Champagne Cellar',
                  'Dyson Supersonic Hair Care',
                  'Sub-Zero Mini Bar & Espresso Bar'
                ]).map((amenity, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center gap-2.5 p-3.5 bg-white border border-[#E8E2D9] rounded text-xs text-charcoal-700 font-light"
                  >
                    <Check className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Luxury Reservation Card */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#E8E2D9] rounded-lg p-8 shadow-md sticky top-24 space-y-6">
              
              {/* Header Price Strip */}
              <div className="flex items-baseline justify-between pb-4 border-b border-[#E8E2D9]">
                <div>
                  <span className="text-[9px] uppercase tracking-widest font-sans font-bold text-charcoal-400 block">
                    Nightly Rate
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-serif font-bold text-charcoal-900">
                      ₹{room.price}
                    </span>
                    <span className="text-xs text-charcoal-400 font-sans font-normal">/ Night</span>
                  </div>
                </div>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded font-bold uppercase">
                  Best Rate Guaranteed
                </span>
              </div>

              {/* Date & Guest Inputs */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[9px] uppercase tracking-widest font-sans font-bold text-charcoal-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-gold-500" /> Check-In
                    </label>
                    <input 
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="bg-sand-50 border border-[#E8E2D9] px-3 py-2 text-xs font-medium text-charcoal-900 rounded focus:outline-none focus:border-gold-500"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[9px] uppercase tracking-widest font-sans font-bold text-charcoal-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-gold-500" /> Check-Out
                    </label>
                    <input 
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="bg-sand-50 border border-[#E8E2D9] px-3 py-2 text-xs font-medium text-charcoal-900 rounded focus:outline-none focus:border-gold-500"
                    />
                  </div>
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[9px] uppercase tracking-widest font-sans font-bold text-charcoal-400 flex items-center gap-1">
                    <Users className="w-3 h-3 text-gold-500" /> Number of Guests
                  </label>
                  <select 
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="bg-sand-50 border border-[#E8E2D9] px-3 py-2 text-xs font-medium text-charcoal-900 rounded focus:outline-none focus:border-gold-500 cursor-pointer"
                  >
                    {[...Array(room.capacity || 2)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1} {i + 1 === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Real-time Availability Feedback Badge */}
              <div className="pt-1">
                {isCheckingAvailability ? (
                  <div className="flex items-center gap-2 text-xs text-charcoal-500 py-1 font-mono">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-gold-500" />
                    <span>Verifying calendar availability...</span>
                  </div>
                ) : isAvailable === true ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Residence is available for the selected dates!</span>
                  </div>
                ) : isAvailable === false ? (
                  <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-800 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>{availabilityMessage || 'Selected dates conflict with an existing reservation.'}</span>
                  </div>
                ) : null}
              </div>

              {/* Transparent Price Computation */}
              {breakdown && (
                <div className="space-y-2.5 pt-4 border-t border-[#E8E2D9] text-xs text-charcoal-600">
                  <div className="flex justify-between">
                    <span>Stay Rate ({nights} Night{nights > 1 ? 's' : ''} × ₹{room.price})</span>
                    <span className="font-semibold text-charcoal-900">₹{breakdown.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-charcoal-400">
                    <span>Resort & Concierge Fee</span>
                    <span className="text-emerald-700 font-semibold uppercase text-[10px]">Complimentary</span>
                  </div>
                  <div className="flex justify-between text-charcoal-400">
                    <span>Taxes & Service Charges</span>
                    <span className="text-emerald-700 font-semibold uppercase text-[10px]">Included</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-[#E8E2D9] text-base font-bold text-charcoal-900">
                    <span>Total Amount</span>
                    <span className="text-gold-600 font-serif text-xl">₹{breakdown.total}</span>
                  </div>
                </div>
              )}

              {/* Reservation CTA Button */}
              <button
                onClick={handleBookingRedirect}
                disabled={isAvailable === false || nights <= 0}
                className="w-full bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white font-sans text-xs uppercase tracking-widest font-bold py-4 transition-all duration-300 border border-charcoal-900 hover:border-gold-500 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Proceed to Reservation & Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="space-y-2 pt-4 border-t border-[#E8E2D9] text-[11px] text-charcoal-400">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                  <span>Complimentary cancellation up to 48 hours before check-in</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                  <span>Includes champagne breakfast and clifftop thermal spa access</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
