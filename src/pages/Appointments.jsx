import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, Calendar, Clock, Users, ShieldCheck, 
  CheckCircle2, Info, Loader2, ArrowRight, AlertCircle, RefreshCw, Lock 
} from 'lucide-react';
import { getServices } from '../services/serviceService';
import { createAppointment } from '../services/appointmentService';
import { 
  createAppointmentPaymentOrder, 
  verifyPayment, 
  launchRazorpayCheckout 
} from '../services/paymentService';
import { useAuth } from '../context/AuthContext';

export default function Appointments() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, authenticated } = useAuth();
  
  // Check if a service category or service was passed from state
  const initialCategory = location.state?.category || '';
  
  // Data states
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Booking Form States
  const [selectedService, setSelectedService] = useState(null);
  
  const getTomorrowString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const [appointmentDate, setAppointmentDate] = useState(getTomorrowString());
  const [appointmentTime, setAppointmentTime] = useState('14:00');
  const [guestsCount, setGuestsCount] = useState('2');
  const [specialNotes, setSpecialNotes] = useState('');

  const [formErrors, setFormErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [createdAppointment, setCreatedAppointment] = useState(null);
  const [paymentDetails, setPaymentDetails] = useState(null);

  // Fetch services from MongoDB
  const fetchServicesData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getServices();
      const loadedServices = response.data || [];
      setServices(loadedServices);

      if (loadedServices.length > 0) {
        const matched = initialCategory 
          ? loadedServices.find((s) => s.category.toLowerCase() === initialCategory.toLowerCase()) 
          : null;
        setSelectedService(matched || loadedServices[0]);
      }
    } catch (err) {
      setError(err.message || 'Unable to load services. Please check the backend connection.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchServicesData();
  }, []);

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setApiError(null);
    const formElement = document.getElementById('booking-form-section');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const validateForm = () => {
    const errors = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!appointmentDate) {
      errors.appointmentDate = 'Please select a date';
    } else {
      const selectedDate = new Date(appointmentDate);
      if (selectedDate < today) {
        errors.appointmentDate = 'Date cannot be in the past';
      }
    }

    if (!appointmentTime) {
      errors.appointmentTime = 'Please select a time slot';
    }

    if (!guestsCount || Number(guestsCount) < 1) {
      errors.guestsCount = 'At least 1 guest is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedService) return;
    setApiError(null);

    if (!authenticated) {
      navigate('/login', {
        state: {
          from: location,
          appointmentDetails: {
            serviceId: selectedService._id || selectedService.id,
            date: appointmentDate,
            time: appointmentTime,
            guests: guestsCount,
            notes: specialNotes,
          },
        },
      });
      return;
    }

    if (validateForm()) {
      setIsSubmitting(true);
      try {
        // 1. Create Appointment in MongoDB (pending, unpaid)
        const appRes = await createAppointment({
          serviceId: selectedService._id || selectedService.id,
          date: appointmentDate,
          time: appointmentTime,
          guests: Number(guestsCount) || 1,
          notes: specialNotes,
        });

        const newAppointment = appRes.data;
        setCreatedAppointment(newAppointment);

        // 2. Create Razorpay Order on backend
        const orderRes = await createAppointmentPaymentOrder(newAppointment._id);
        const { order, keyId } = orderRes;

        // 3. Launch Razorpay Checkout
        await launchRazorpayCheckout({
          order,
          keyId,
          title: `Aurelia Spa - ${selectedService.name}`,
          description: `Appointment for ${guestsCount} Guests on ${appointmentDate} at ${appointmentTime}`,
          prefill: {
            name: currentUser?.name || '',
            email: currentUser?.email || '',
            contact: currentUser?.phone || '',
          },
          onSuccess: async (razorpayResponse) => {
            try {
              // 4. Verify payment signature on backend
              const verifyRes = await verifyPayment({
                razorpay_order_id: razorpayResponse.razorpay_order_id,
                razorpay_payment_id: razorpayResponse.razorpay_payment_id,
                razorpay_signature: razorpayResponse.razorpay_signature,
                appointmentId: newAppointment._id,
              });

              if (verifyRes.success) {
                setPaymentDetails({
                  paymentId: razorpayResponse.razorpay_payment_id,
                  orderId: razorpayResponse.razorpay_order_id,
                  amount: order.amount / 100,
                  currency: order.currency,
                });
                setShowSuccess(true);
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
        setApiError(err.message || 'Unable to schedule appointment. The slot may be already booked.');
      }
    }
  };

  const timeSlots = [
    '09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '18:00', '19:30'
  ];

  return (
    <div className="w-full">
      {/* Success Modal Overlay */}
      <AnimatePresence>
        {showSuccess && createdAppointment && selectedService && (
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
              <h2 className="font-serif text-3xl font-light text-charcoal-900 mb-4">Appointment Confirmed</h2>
              
              <p className="text-sm text-charcoal-500 max-w-md mx-auto leading-relaxed mb-8">
                Your payment has been received and verified. Your session for <span className="font-semibold text-charcoal-800">{selectedService.name}</span> is confirmed.
              </p>

              <div className="bg-charcoal-50 border border-charcoal-200/40 p-4 max-w-sm mx-auto mb-10 text-left space-y-2.5 text-xs text-charcoal-600">
                <div className="flex justify-between">
                  <span className="font-semibold text-charcoal-400">Appointment ID</span>
                  <span className="font-mono font-bold text-charcoal-950">#{createdAppointment._id?.slice(-8).toUpperCase()}</span>
                </div>
                {paymentDetails && (
                  <div className="flex justify-between">
                    <span className="font-semibold text-charcoal-400">Razorpay Payment ID</span>
                    <span className="font-mono font-bold text-charcoal-800">{paymentDetails.paymentId}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="font-semibold text-charcoal-400">Experience</span>
                  <span className="font-medium">{selectedService.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-charcoal-400">Scheduled Date & Time</span>
                  <span>{new Date(createdAppointment.date).toLocaleDateString()} at {createdAppointment.time} hrs</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-charcoal-400">Party Size</span>
                  <span>{createdAppointment.guests} Guest(s)</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-charcoal-200">
                  <span className="font-semibold text-charcoal-400">Total Paid</span>
                  <span className="font-serif font-bold text-gold-600 text-sm">₹{createdAppointment.totalAmount}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  to={`/appointments/${createdAppointment._id}`}
                  className="bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white font-sans text-xs uppercase tracking-widest font-bold py-4 px-8 transition-colors text-center border border-charcoal-900 hover:border-gold-500"
                >
                  View Appointment Voucher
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

      {/* Hero Header */}
      <section className="relative h-[40vh] min-h-[300px] flex items-center justify-center bg-charcoal-900 text-white">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1920&q=80" 
            alt="Spa Banner" 
            className="w-full h-full object-cover brightness-[0.5]"
          />
        </div>
        <div className="relative z-10 text-center max-w-2xl px-6">
          <span className="text-[10px] tracking-[0.3em] font-sans uppercase font-bold text-gold-400 block mb-3">
            Holistic Wellbeing & Gastronomy
          </span>
          <h1 className="font-serif text-4xl md:text-6xl font-light tracking-wide text-charcoal-50 mb-4">
            Curated Experiences
          </h1>
          <p className="text-xs md:text-sm text-charcoal-200 font-light leading-relaxed">
            Reserve bespoke spa rituals, private dining encounters, and wellness appointments with the Aurelia concierge.
          </p>
        </div>
      </section>

      {/* Main Appointment Container */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        
        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 p-6 rounded-lg mb-12 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-red-700">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span className="text-xs">{error}</span>
            </div>
            <button 
              onClick={fetchServicesData}
              className="bg-red-700 text-white px-4 py-2 text-[10px] uppercase font-bold tracking-widest cursor-pointer hover:bg-red-800 transition-colors shrink-0"
            >
              Retry Loading
            </button>
          </div>
        )}

        {/* Loading Spinner */}
        {isLoading ? (
          <div className="py-24 text-center">
            <Loader2 className="w-10 h-10 text-gold-500 animate-spin mx-auto mb-4" />
            <h3 className="font-serif text-xl text-charcoal-800 mb-1">Loading Services</h3>
            <p className="text-xs text-charcoal-400">Retrieving spa and gastronomy services from records...</p>
          </div>
        ) : (
          <>
            {/* Section 1: Services Catalog */}
            <div className="mb-20">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-charcoal-200/60 gap-4">
                <div>
                  <span className="text-[10px] tracking-widest font-sans uppercase font-bold text-gold-600 block mb-1">
                    Signature Offerings
                  </span>
                  <h2 className="font-serif text-2xl md:text-3xl font-light text-charcoal-900">
                    Select a Sanctuary Experience
                  </h2>
                </div>
                <span className="text-xs text-charcoal-400">
                  {services.length} luxury services available for appointment booking
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {services.map((svc) => {
                  const isSelected = selectedService?._id === svc._id;
                  const serviceImg = svc.image || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80';

                  return (
                    <div 
                      key={svc._id}
                      onClick={() => handleServiceSelect(svc)}
                      className={`group bg-white border rounded-lg overflow-hidden transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                        isSelected 
                          ? 'border-gold-500 shadow-md ring-1 ring-gold-500' 
                          : 'border-charcoal-200/60 hover:border-charcoal-300 hover:shadow-sm'
                      }`}
                    >
                      <div>
                        {/* Image wrapper */}
                        <div className="relative h-48 overflow-hidden bg-charcoal-100">
                          <img 
                            src={serviceImg} 
                            alt={svc.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute top-3 left-3 bg-charcoal-900/90 text-gold-300 text-[9px] uppercase tracking-widest font-bold px-2.5 py-1 rounded">
                            {svc.category}
                          </div>
                          <div className="absolute bottom-3 right-3 bg-white/95 text-charcoal-900 text-xs font-serif font-bold px-3 py-1 rounded shadow-sm">
                            ₹{svc.price} <span className="text-[9px] font-sans font-normal text-charcoal-400">/ Person</span>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="p-6">
                          <div className="flex items-center justify-between text-[11px] text-charcoal-400 mb-2 font-mono">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-gold-500" />
                              {svc.duration || '60 Mins'}
                            </span>
                            <span className="capitalize">{svc.status || 'Available'}</span>
                          </div>
                          
                          <h3 className="font-serif text-xl font-semibold text-charcoal-900 mb-2 group-hover:text-gold-600 transition-colors">
                            {svc.name}
                          </h3>
                          <p className="text-xs text-charcoal-500 line-clamp-2 leading-relaxed">
                            {svc.description}
                          </p>
                        </div>
                      </div>

                      {/* Select CTA button */}
                      <div className="p-6 pt-0">
                        <button
                          type="button"
                          className={`w-full py-2.5 text-xs uppercase tracking-widest font-bold transition-colors ${
                            isSelected 
                              ? 'bg-gold-500 text-charcoal-900' 
                              : 'bg-charcoal-50 text-charcoal-700 hover:bg-charcoal-900 hover:text-white'
                          }`}
                        >
                          {isSelected ? '✓ Selected for Booking' : 'Select Experience'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 2: Booking Form Section */}
            {selectedService && (
              <div id="booking-form-section" className="scroll-mt-24">
                <div className="bg-white border border-charcoal-200/60 rounded-lg p-8 md:p-12 shadow-sm">
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 mb-8 border-b border-charcoal-100">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.25em] text-gold-600 font-bold font-sans block mb-1">
                        Step 2: Reserve & Pay
                      </span>
                      <h2 className="font-serif text-2xl md:text-3xl font-light text-charcoal-900">
                        Book {selectedService.name}
                      </h2>
                    </div>
                    <div className="flex items-center gap-4 bg-charcoal-50 border border-charcoal-200/50 px-4 py-2.5 rounded text-xs text-charcoal-600">
                      <div>
                        <span className="text-charcoal-400 block text-[9px] uppercase font-bold">Category</span>
                        <span className="font-semibold text-charcoal-900">{selectedService.category}</span>
                      </div>
                      <div className="h-6 w-px bg-charcoal-200" />
                      <div>
                        <span className="text-charcoal-400 block text-[9px] uppercase font-bold">Rate</span>
                        <span className="font-bold text-gold-600 font-serif">₹{selectedService.price}</span>
                      </div>
                    </div>
                  </div>

                  {/* Form Error Banner */}
                  {apiError && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded text-xs text-red-800 flex items-center gap-3">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{apiError}</span>
                    </div>
                  )}

                  <form onSubmit={handleBookingSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      
                      {/* Date Picker */}
                      <div className="flex flex-col space-y-1.5">
                        <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-gold-500" /> Appointment Date
                        </label>
                        <input 
                          type="date"
                          value={appointmentDate}
                          onChange={(e) => {
                            setAppointmentDate(e.target.value);
                            setApiError(null);
                          }}
                          required
                          className={`bg-charcoal-50 border px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-800 ${
                            formErrors.appointmentDate ? 'border-red-400' : 'border-charcoal-200/80'
                          }`}
                        />
                        {formErrors.appointmentDate && (
                          <span className="text-[10px] text-red-500">{formErrors.appointmentDate}</span>
                        )}
                      </div>

                      {/* Time Slots */}
                      <div className="flex flex-col space-y-1.5">
                        <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-gold-500" /> Preferred Time Slot
                        </label>
                        <select
                          value={appointmentTime}
                          onChange={(e) => {
                            setAppointmentTime(e.target.value);
                            setApiError(null);
                          }}
                          className="bg-charcoal-50 border border-charcoal-200/80 px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-800 cursor-pointer"
                        >
                          {timeSlots.map((time) => (
                            <option key={time} value={time}>
                              {time} hrs
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Guests Count */}
                      <div className="flex flex-col space-y-1.5">
                        <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-gold-500" /> Number of Guests
                        </label>
                        <select
                          value={guestsCount}
                          onChange={(e) => setGuestsCount(e.target.value)}
                          className="bg-charcoal-50 border border-charcoal-200/80 px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-800 cursor-pointer"
                        >
                          {[1, 2, 3, 4, 5, 6].map((num) => (
                            <option key={num} value={num}>
                              {num} {num === 1 ? 'Guest' : 'Guests'}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Special Notes */}
                    <div className="flex flex-col space-y-1.5">
                      <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500">
                        Special Requests / Medical Notes / Preferences (Optional)
                      </label>
                      <textarea 
                        rows="3"
                        value={specialNotes}
                        onChange={(e) => setSpecialNotes(e.target.value)}
                        placeholder="E.g., deep-tissue massage pressure, dietary allergies for private chef, essential oil scent preferences..."
                        className="bg-charcoal-50 border border-charcoal-200/80 px-4 py-3 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-800"
                      />
                    </div>

                    {/* Live Pricing Summary & Razorpay Action */}
                    <div className="bg-charcoal-50 border border-charcoal-200/60 p-6 rounded-lg flex flex-col md:flex-row items-center justify-between gap-6">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-charcoal-400 font-bold block mb-1">
                          Calculated Amount
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl md:text-3xl font-serif font-bold text-charcoal-900">
                            ₹{Number(selectedService.price) * Number(guestsCount)}
                          </span>
                          <span className="text-xs text-charcoal-500 font-sans">
                            (₹{selectedService.price} × {guestsCount} Guests)
                          </span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full md:w-auto bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white font-sans text-xs uppercase tracking-widest font-bold py-4 px-10 transition-all duration-300 border border-charcoal-900 hover:border-gold-500 shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shrink-0"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-gold-500" />
                            <span>Processing with Razorpay...</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-4 h-4 text-gold-400" />
                            <span>{authenticated ? 'Pay with Razorpay' : 'Sign In to Book'}</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
