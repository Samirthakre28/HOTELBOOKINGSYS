import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CreditCard, ShieldCheck, CheckCircle2, Calendar, 
  Users, Landmark, AlertCircle, Loader2, BedDouble, ArrowRight, Lock 
} from 'lucide-react';
import { getRooms, getRoomById } from '../services/roomService';
import { createBooking } from '../services/bookingService';
import { 
  createBookingPaymentOrder, 
  verifyPayment, 
  launchRazorpayCheckout 
} from '../services/paymentService';
import { useAuth } from '../context/AuthContext';

export default function Booking() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, authenticated } = useAuth();

  // Retrieve reservation details from state
  const passedState = location.state || {};
  const selectedRoomId = passedState.roomId || null;

  // Data states
  const [room, setRoom] = useState(null);
  const [loadingRoom, setLoadingRoom] = useState(true);

  // Set default dates if not passed
  const getTomorrowString = (offset = 1) => {
    const today = new Date();
    today.setDate(today.getDate() + offset);
    return today.toISOString().split('T')[0];
  };

  const [checkIn, setCheckIn] = useState(passedState.checkIn || getTomorrowString(1));
  const [checkOut, setCheckOut] = useState(passedState.checkOut || getTomorrowString(2));
  const [guests, setGuests] = useState(passedState.guests || '2');

  // Pricing calculations
  const [nights, setNights] = useState(passedState.totalNights || 1);
  const [pricing, setPricing] = useState(passedState.pricing || null);

  // Form states
  const [formData, setFormData] = useState({
    firstName: currentUser?.name ? currentUser.name.split(' ')[0] : '',
    lastName: currentUser?.name ? currentUser.name.split(' ').slice(1).join(' ') : '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    requests: '',
  });

  const [formErrors, setFormErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);
  const [paymentDetails, setPaymentDetails] = useState(null);

  // If unauthenticated, redirect to login
  useEffect(() => {
    if (!authenticated) {
      navigate('/login', { 
        state: { 
          from: location,
          bookingDetails: passedState 
        } 
      });
    }
  }, [authenticated, navigate, location, passedState]);

  // Fetch room data
  useEffect(() => {
    const fetchTargetRoom = async () => {
      setLoadingRoom(true);
      try {
        if (selectedRoomId) {
          const res = await getRoomById(selectedRoomId);
          if (res.data) {
            setRoom(res.data);
            return;
          }
        }
        // Fallback: fetch all rooms and pick the first
        const allRes = await getRooms();
        if (allRes.data && allRes.data.length > 0) {
          setRoom(allRes.data[0]);
        }
      } catch (err) {
        console.error('Failed to load room for booking:', err);
      } finally {
        setLoadingRoom(false);
      }
    };

    fetchTargetRoom();
  }, [selectedRoomId]);

  // Recalculate price when dates or room changes
  useEffect(() => {
    if (!room) return;

    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    
    if (d2 > d1) {
      const diffTime = Math.abs(d2 - d1);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setNights(diffDays);

      const roomTotal = room.price * diffDays;
      const resortFee = 45 * diffDays;
      const tax = parseFloat((roomTotal * 0.10).toFixed(2));
      const total = roomTotal + resortFee + tax;

      setPricing({
        subtotal: roomTotal,
        resortFee,
        tax,
        total
      });
    } else {
      setNights(0);
      setPricing(null);
    }
  }, [checkIn, checkOut, room]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (formErrors[name]) {
      setFormErrors({ ...formErrors, [name]: '' });
    }
    if (apiError) {
      setApiError(null);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.firstName.trim()) errors.firstName = 'First name is required';
    if (!formData.lastName.trim()) errors.lastName = 'Last name is required';
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);

    if (!pricing || nights <= 0 || !room) {
      setApiError("Please select valid check-in and check-out dates.");
      return;
    }
    
    if (validateForm()) {
      setIsSubmitting(true);
      try {
        // 1. Create Room Booking on backend (status: pending, paymentStatus: unpaid)
        const bookingRes = await createBooking({
          roomId: room._id || room.id,
          checkIn,
          checkOut,
          guests: Number(guests) || 1,
        });

        const newBooking = bookingRes.data;
        setCreatedBooking(newBooking);

        // 2. Create Razorpay Order on backend
        const orderRes = await createBookingPaymentOrder(newBooking._id);
        const { order, keyId } = orderRes;

        // 3. Launch Razorpay Checkout
        await launchRazorpayCheckout({
          order,
          keyId,
          title: `Aurelia Grand - ${room.name}`,
          description: `Room Booking for ${nights} Nights (${checkIn} to ${checkOut})`,
          prefill: {
            name: `${formData.firstName} ${formData.lastName}`.trim(),
            email: formData.email,
            contact: formData.phone,
          },
          onSuccess: async (razorpayResponse) => {
            try {
              // 4. Verify payment signature on backend
              const verifyRes = await verifyPayment({
                razorpay_order_id: razorpayResponse.razorpay_order_id,
                razorpay_payment_id: razorpayResponse.razorpay_payment_id,
                razorpay_signature: razorpayResponse.razorpay_signature,
                bookingId: newBooking._id,
              });

              if (verifyRes.success) {
                setPaymentDetails({
                  paymentId: razorpayResponse.razorpay_payment_id,
                  orderId: razorpayResponse.razorpay_order_id,
                  amount: order.amount / 100,
                  currency: order.currency,
                });
                setBookingSuccess(true);
              }
            } catch (verErr) {
              setApiError(verErr.message || 'Payment signature verification failed.');
            } finally {
              setIsSubmitting(false);
            }
          },
          onDismiss: () => {
            setIsSubmitting(false);
            setApiError('Payment was not completed. You can complete payment anytime from your Dashboard.');
          },
          onError: (err) => {
            setIsSubmitting(false);
            setApiError(err.description || err.message || 'Payment transaction failed.');
          },
        });
      } catch (err) {
        setIsSubmitting(false);
        setApiError(err.message || 'Unable to initiate reservation and payment.');
      }
    }
  };

  if (loadingRoom) {
    return (
      <div className="w-full pt-[73px] bg-charcoal-50 min-h-screen pb-24 flex items-center justify-center">
        <div className="text-center py-20">
          <Loader2 className="w-10 h-10 text-gold-500 animate-spin mx-auto mb-4" />
          <p className="text-xs font-sans tracking-widest uppercase text-charcoal-500">Preparing Reservation Checkout...</p>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="w-full pt-[73px] bg-charcoal-50 min-h-screen pb-24 flex items-center justify-center">
        <div className="text-center py-20 px-6 max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="font-serif text-2xl text-charcoal-900 mb-2">No Suite Selected</h2>
          <p className="text-xs text-charcoal-500 mb-6">Please choose a residence from our suites catalog to proceed.</p>
          <Link to="/rooms" className="bg-gold-500 hover:bg-gold-600 text-charcoal-900 px-6 py-3 text-xs uppercase tracking-widest font-bold">
            Browse Suites
          </Link>
        </div>
      </div>
    );
  }

  const roomImg = (room.images && room.images.length > 0) ? room.images[0] : 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80';
  const roomType = room.roomType || room.type || 'Deluxe';

  return (
    <div className="w-full pt-[73px] bg-charcoal-50 pb-24">
      {/* 1. SUCCESS OVERLAY SCREEN */}
      <AnimatePresence>
        {bookingSuccess && createdBooking && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-charcoal-900/80 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white border border-charcoal-200/50 rounded-lg p-8 md:p-12 max-w-xl w-full text-center shadow-2xl relative overflow-hidden"
            >
              <div className="h-1.5 bg-gold-500 absolute top-0 left-0 w-full" />
              <CheckCircle2 className="w-16 h-16 text-gold-500 mx-auto mb-6" />
              
              <span className="text-[10px] tracking-[0.3em] font-sans uppercase font-bold text-gold-500 block mb-2">
                Payment Verified with Razorpay
              </span>
              <h2 className="font-serif text-3xl font-light text-charcoal-900 mb-4">Reservation Confirmed</h2>
              
              <p className="text-sm text-charcoal-500 max-w-md mx-auto leading-relaxed mb-8">
                Thank you, <span className="font-semibold text-charcoal-800">{formData.firstName || currentUser?.name}</span>. Your payment has been verified and your booking for <span className="font-semibold text-charcoal-800">{room.name}</span> is officially confirmed.
              </p>

              <div className="bg-charcoal-50 border border-charcoal-200/40 p-4 max-w-sm mx-auto mb-10 text-left space-y-2.5 text-xs text-charcoal-600">
                <div className="flex justify-between">
                  <span className="font-semibold text-charcoal-400">Booking ID</span>
                  <span className="font-mono font-bold text-charcoal-950">#{createdBooking._id?.slice(-8).toUpperCase()}</span>
                </div>
                {paymentDetails && (
                  <div className="flex justify-between">
                    <span className="font-semibold text-charcoal-400">Razorpay Payment ID</span>
                    <span className="font-mono font-bold text-charcoal-800">{paymentDetails.paymentId}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="font-semibold text-charcoal-400">Residence</span>
                  <span className="font-medium">{room.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-charcoal-400">Dates</span>
                  <span>{new Date(createdBooking.checkIn).toLocaleDateString()} – {new Date(createdBooking.checkOut).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-charcoal-400">Total Paid</span>
                  <span className="font-bold text-gold-600 font-serif text-sm">₹{createdBooking.totalAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-charcoal-400">Payment Status</span>
                  <span className="text-emerald-700 font-bold uppercase text-[10px] bg-emerald-100 px-2 py-0.5 rounded">PAID & VERIFIED</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  to={`/bookings/${createdBooking._id}`}
                  className="bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white font-sans text-xs uppercase tracking-widest font-bold py-4 px-8 transition-colors text-center border border-charcoal-900 hover:border-gold-500"
                >
                  View Booking Receipt
                </Link>
                <Link 
                  to="/dashboard"
                  className="border border-charcoal-200 hover:border-charcoal-900 text-charcoal-800 font-sans text-xs uppercase tracking-widest font-bold py-4 px-8 transition-colors text-center"
                >
                  My Dashboard
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-8">
        <h1 className="font-serif text-3xl md:text-5xl font-light text-charcoal-900 mb-2">Secure Reservation & Payment</h1>
        <p className="text-sm text-charcoal-500 mb-10">Confirm your details and complete online payment with Razorpay to guarantee your stay.</p>

        {/* Error banner */}
        {apiError && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
            <span>{apiError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
          {/* Left Columns: Guest Forms */}
          <div className="lg:col-span-2 space-y-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Card 1: Personal Details */}
              <div className="bg-white border border-charcoal-200/50 rounded-lg p-6 md:p-8 shadow-sm">
                <h3 className="font-serif text-lg font-semibold text-charcoal-900 mb-6 pb-2 border-b border-charcoal-100 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-gold-100 border border-gold-200/40 text-gold-600 flex items-center justify-center text-xs font-bold font-sans">1</span>
                  Guest Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500">First Name</label>
                    <input 
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className={`bg-charcoal-50 border px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-800 ${
                        formErrors.firstName ? 'border-red-400 focus:border-red-400' : 'border-charcoal-200/80'
                      }`}
                    />
                    {formErrors.firstName && <span className="text-[10px] text-red-500">{formErrors.firstName}</span>}
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500">Last Name</label>
                    <input 
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className={`bg-charcoal-50 border px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-800 ${
                        formErrors.lastName ? 'border-red-400 focus:border-red-400' : 'border-charcoal-200/80'
                      }`}
                    />
                    {formErrors.lastName && <span className="text-[10px] text-red-500">{formErrors.lastName}</span>}
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500">Email Address</label>
                    <input 
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`bg-charcoal-50 border px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-800 ${
                        formErrors.email ? 'border-red-400 focus:border-red-400' : 'border-charcoal-200/80'
                      }`}
                    />
                    {formErrors.email && <span className="text-[10px] text-red-500">{formErrors.email}</span>}
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500">Phone Connection</label>
                    <input 
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+91 98765 43210"
                      className="bg-charcoal-50 border border-charcoal-200/80 px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-800"
                    />
                  </div>
                </div>

                <div className="flex flex-col space-y-1 mt-6">
                  <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500">Special Concierge Requests</label>
                  <textarea 
                    rows="3"
                    name="requests"
                    value={formData.requests}
                    onChange={handleInputChange}
                    placeholder="E.g., early check-in, high-floor preference, champagne arrival..."
                    className="bg-charcoal-50 border border-charcoal-200/80 px-4 py-3 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-800"
                  />
                </div>
              </div>

              {/* Card 2: Date & Guest Selection */}
              <div className="bg-white border border-charcoal-200/50 rounded-lg p-6 md:p-8 shadow-sm">
                <h3 className="font-serif text-lg font-semibold text-charcoal-900 mb-6 pb-2 border-b border-charcoal-100 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-gold-100 border border-gold-200/40 text-gold-600 flex items-center justify-center text-xs font-bold font-sans">2</span>
                  Stay Dates & Guests
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-gold-500" /> Check-In
                    </label>
                    <input 
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      required
                      className="bg-charcoal-50 border border-charcoal-200/80 px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 text-charcoal-800"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-gold-500" /> Check-Out
                    </label>
                    <input 
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      required
                      className="bg-charcoal-50 border border-charcoal-200/80 px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 text-charcoal-800"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-gold-500" /> Guests
                    </label>
                    <select 
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="bg-charcoal-50 border border-charcoal-200/80 px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 text-charcoal-800 cursor-pointer"
                    >
                      {[...Array(room.capacity || 2)].map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1} {i + 1 === 1 ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Submit / Pay Action */}
              <button
                type="submit"
                disabled={isSubmitting || nights <= 0}
                className="w-full bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white font-sans text-xs uppercase tracking-widest font-bold py-5 transition-all duration-300 border border-charcoal-900 hover:border-gold-500 shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-gold-500" />
                    <span>Processing with Razorpay...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-gold-400" />
                    <span>Pay Now with Razorpay (₹{room.price * nights})</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-charcoal-200/50 rounded-lg p-6 md:p-8 shadow-sm sticky top-24">
              <span className="text-[10px] tracking-widest font-sans uppercase font-bold text-gold-500 block mb-2">Reservation Summary</span>
              <h3 className="font-serif text-xl font-semibold text-charcoal-900 mb-6">Selected Suite</h3>

              <div className="relative h-48 rounded-md overflow-hidden mb-6">
                <img src={roomImg} alt={room.name} className="w-full h-full object-cover" />
                <div className="absolute top-3 right-3 bg-charcoal-900/90 text-gold-300 text-xs font-serif px-3 py-1.5 rounded shadow">
                  ₹{room.price} / Night
                </div>
              </div>

              <h4 className="font-serif text-lg font-bold text-charcoal-900 mb-1">{room.name}</h4>
              <p className="text-xs text-gold-600 uppercase tracking-wider font-semibold mb-4">{roomType} Sanctuary • Max {room.capacity} Guests</p>

              <div className="space-y-3 py-4 border-t border-b border-charcoal-100 text-xs text-charcoal-600">
                <div className="flex justify-between">
                  <span className="text-charcoal-400 font-medium">Check-In</span>
                  <span className="font-semibold text-charcoal-900">{checkIn || 'Not Selected'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal-400 font-medium">Check-Out</span>
                  <span className="font-semibold text-charcoal-900">{checkOut || 'Not Selected'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal-400 font-medium">Duration</span>
                  <span className="font-semibold text-charcoal-900">{nights} Night(s)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal-400 font-medium">Guests</span>
                  <span className="font-semibold text-charcoal-900">{guests} Guest(s)</span>
                </div>
              </div>

              {/* Price computation */}
              {pricing ? (
                <div className="pt-4 space-y-2 text-xs text-charcoal-500">
                  <div className="flex justify-between">
                    <span>Suite Rate ({nights} Nights)</span>
                    <span>₹{pricing.subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Resort & Spa Fee</span>
                    <span>₹{pricing.resortFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (10%)</span>
                    <span>₹{pricing.tax}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-charcoal-200 text-sm font-bold text-charcoal-900">
                    <span>Total Amount</span>
                    <span className="text-gold-600 font-serif text-lg">₹{pricing.total}</span>
                  </div>
                </div>
              ) : (
                <div className="pt-4 text-xs text-charcoal-400 text-center">
                  Select dates to compute total price.
                </div>
              )}

              <div className="mt-6 pt-6 border-t border-charcoal-100 space-y-2 text-[11px] text-charcoal-400">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                  <span>256-Bit SSL Encrypted Razorpay Checkout</span>
                </div>
                <div className="flex items-center gap-2">
                  <Landmark className="w-3.5 h-3.5 text-gold-500 shrink-0" />
                  <span>UPI, Cards, NetBanking, and Wallets Accepted</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
