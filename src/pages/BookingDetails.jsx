import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Calendar, Users, ShieldCheck, 
  CreditCard, Loader2, AlertCircle, RefreshCw, 
  BedDouble, CheckCircle2, XCircle, Clock, Lock 
} from 'lucide-react';
import { getBookingById, cancelBooking } from '../services/bookingService';
import { 
  createBookingPaymentOrder, 
  verifyPayment, 
  launchRazorpayCheckout 
} from '../services/paymentService';
import { useAuth } from '../context/AuthContext';

export default function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, isAdmin } = useAuth();

  const [booking, setBooking] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  const fetchBooking = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getBookingById(id);
      if (response && response.data) {
        setBooking(response.data);
      } else {
        setError('Booking record not found.');
      }
    } catch (err) {
      setError(err.message || 'Unable to retrieve reservation details.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    if (id) {
      fetchBooking();
    }
  }, [id]);

  const handlePayNow = async () => {
    if (!booking) return;
    setIsPaying(true);
    setActionMessage(null);
    try {
      const orderRes = await createBookingPaymentOrder(booking._id);
      const { order, keyId } = orderRes;

      await launchRazorpayCheckout({
        order,
        keyId,
        title: `Aurelia Grand - ${booking.room?.name || 'Sanctuary'}`,
        description: `Room Booking Payment (ID: #${booking._id.slice(-8).toUpperCase()})`,
        prefill: {
          name: booking.user?.name || currentUser?.name || '',
          email: booking.user?.email || currentUser?.email || '',
          contact: booking.user?.phone || currentUser?.phone || '',
        },
        onSuccess: async (razorpayResponse) => {
          try {
            const verifyRes = await verifyPayment({
              razorpay_order_id: razorpayResponse.razorpay_order_id,
              razorpay_payment_id: razorpayResponse.razorpay_payment_id,
              razorpay_signature: razorpayResponse.razorpay_signature,
              bookingId: booking._id,
            });

            if (verifyRes.success) {
              setActionMessage({ type: 'success', text: 'Payment verified successfully with Razorpay!' });
              fetchBooking();
            }
          } catch (verErr) {
            setActionMessage({ type: 'error', text: verErr.message || 'Signature verification failed.' });
          } finally {
            setIsPaying(false);
          }
        },
        onDismiss: () => {
          setIsPaying(false);
          setActionMessage({ type: 'error', text: 'Payment session dismissed.' });
        },
        onError: (err) => {
          setIsPaying(false);
          setActionMessage({ type: 'error', text: err.description || err.message || 'Payment failed.' });
        },
      });
    } catch (err) {
      setIsPaying(false);
      setActionMessage({ type: 'error', text: err.message || 'Unable to initiate Razorpay checkout.' });
    }
  };

  const handleCancel = async () => {
    const confirmCancel = window.confirm('Are you sure you want to cancel this sanctuary reservation?');
    if (!confirmCancel) return;

    setIsCancelling(true);
    setActionMessage(null);
    try {
      const response = await cancelBooking(id);
      if (response && response.data) {
        setBooking(response.data);
        setActionMessage({ type: 'success', text: 'Reservation has been cancelled.' });
      }
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message || 'Unable to cancel reservation.' });
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-[73px] bg-charcoal-50 flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-gold-500 animate-spin mb-4" />
        <p className="font-serif text-charcoal-800 text-sm tracking-wider uppercase">Loading Booking Details...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen pt-[73px] bg-charcoal-50 flex items-center justify-center p-6">
        <div className="bg-white border border-charcoal-200/50 rounded-lg p-8 max-w-md w-full text-center shadow-sm">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="font-serif text-2xl text-charcoal-900 mb-2">Booking Not Found</h2>
          <p className="text-xs text-charcoal-500 mb-6">{error || 'The requested reservation record does not exist or you do not have permission to view it.'}</p>
          <div className="flex justify-center gap-4">
            <button
              onClick={fetchBooking}
              className="inline-flex items-center gap-2 bg-charcoal-900 text-white px-5 py-2.5 text-xs uppercase tracking-widest font-bold"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
            <Link
              to="/dashboard"
              className="bg-gold-500 text-charcoal-900 px-5 py-2.5 text-xs uppercase tracking-widest font-bold inline-block"
            >
              My Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const room = booking.room || {};
  const roomImg = (room.images && room.images.length > 0) ? room.images[0] : 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80';

  const inDate = new Date(booking.checkIn);
  const outDate = new Date(booking.checkOut);
  const nights = Math.ceil(Math.abs(outDate - inDate) / (1000 * 60 * 60 * 24)) || 1;

  const canCancel = booking.bookingStatus === 'pending' || booking.bookingStatus === 'confirmed';
  const canPay = booking.paymentStatus === 'unpaid' && booking.bookingStatus !== 'cancelled';

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded">Confirmed</span>;
      case 'pending':
        return <span className="bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded">Pending Approval</span>;
      case 'cancelled':
        return <span className="bg-red-100 text-red-800 border border-red-200 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded">Cancelled</span>;
      case 'completed':
        return <span className="bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded">Completed</span>;
      default:
        return <span className="bg-charcoal-100 text-charcoal-800 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen pt-[73px] bg-charcoal-50 pb-20">
      <div className="max-w-5xl mx-auto px-6 md:px-12 py-10">
        {/* Navigation Breadcrumb */}
        <div className="mb-8">
          <Link
            to={isAdmin ? '/admin/bookings' : '/dashboard'}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-charcoal-500 hover:text-gold-500 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isAdmin ? 'Back to Admin Bookings' : 'Back to My Dashboard'}</span>
          </Link>
        </div>

        {/* Action feedback message */}
        {actionMessage && (
          <div className={`mb-6 p-4 rounded text-xs flex items-center gap-3 ${
            actionMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {actionMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
            <span>{actionMessage.text}</span>
          </div>
        )}

        {/* Main Booking Receipt Card */}
        <div className="bg-white border border-charcoal-200/50 rounded-lg shadow-sm overflow-hidden">
          {/* Top Header Banner */}
          <div className="bg-charcoal-900 text-white p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] tracking-[0.3em] font-sans uppercase font-bold text-gold-400 block mb-1">
                Official Booking Voucher
              </span>
              <h1 className="font-serif text-2xl md:text-3xl font-light">
                Reservation #{booking._id?.slice(-8).toUpperCase()}
              </h1>
              <p className="text-xs text-charcoal-300 mt-1">Booked on {new Date(booking.createdAt).toLocaleDateString()} at {new Date(booking.createdAt).toLocaleTimeString()}</p>
            </div>
            <div className="flex items-center gap-3">
              {getStatusBadge(booking.bookingStatus)}
              <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded border ${
                booking.paymentStatus === 'paid'
                  ? 'bg-emerald-800 text-emerald-100 border-emerald-600'
                  : 'bg-amber-800/80 text-amber-200 border-amber-600'
              }`}>
                Payment: {booking.paymentStatus}
              </span>
            </div>
          </div>

          <div className="p-6 md:p-10 space-y-8">
            {/* Room Overview Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-charcoal-50/70 border border-charcoal-200/40 rounded-lg">
              <div className="h-40 rounded-md overflow-hidden md:col-span-1">
                <img src={roomImg} alt={room.name} className="w-full h-full object-cover" />
              </div>
              <div className="md:col-span-2 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-gold-600 font-bold block mb-1">{room.roomType || 'Suite'} Residence</span>
                  <h3 className="font-serif text-2xl font-bold text-charcoal-900 mb-2">{room.name}</h3>
                  <p className="text-xs text-charcoal-500 line-clamp-2 leading-relaxed">{room.description}</p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-charcoal-200/40 text-xs text-charcoal-600">
                  <span>Rate: ₹{room.price} / Night</span>
                  <span>Max Capacity: {room.capacity} Guests</span>
                </div>
              </div>
            </div>

            {/* Stay Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-4 bg-white border border-charcoal-200/60 rounded">
                <div className="flex items-center gap-2 text-gold-500 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="text-[10px] uppercase font-bold text-charcoal-400">Check-In</span>
                </div>
                <p className="font-semibold text-charcoal-900 text-sm">{inDate.toLocaleDateString()}</p>
                <p className="text-[10px] text-charcoal-400">From 15:00</p>
              </div>

              <div className="p-4 bg-white border border-charcoal-200/60 rounded">
                <div className="flex items-center gap-2 text-gold-500 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="text-[10px] uppercase font-bold text-charcoal-400">Check-Out</span>
                </div>
                <p className="font-semibold text-charcoal-900 text-sm">{outDate.toLocaleDateString()}</p>
                <p className="text-[10px] text-charcoal-400">Until 11:00</p>
              </div>

              <div className="p-4 bg-white border border-charcoal-200/60 rounded">
                <div className="flex items-center gap-2 text-gold-500 mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-[10px] uppercase font-bold text-charcoal-400">Stay Duration</span>
                </div>
                <p className="font-semibold text-charcoal-900 text-sm">{nights} Night(s)</p>
                <p className="text-[10px] text-charcoal-400">Standard Stay</p>
              </div>

              <div className="p-4 bg-white border border-charcoal-200/60 rounded">
                <div className="flex items-center gap-2 text-gold-500 mb-1">
                  <Users className="w-4 h-4" />
                  <span className="text-[10px] uppercase font-bold text-charcoal-400">Guests</span>
                </div>
                <p className="font-semibold text-charcoal-900 text-sm">{booking.guests} Guest(s)</p>
                <p className="text-[10px] text-charcoal-400">Registered Party</p>
              </div>
            </div>

            {/* Guest & Price Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-charcoal-100">
              {/* Guest Profile */}
              <div>
                <h4 className="font-serif text-base font-bold text-charcoal-900 mb-4">Guest Information</h4>
                <div className="space-y-2.5 text-xs text-charcoal-600 bg-charcoal-50 p-4 rounded border border-charcoal-200/40">
                  <div className="flex justify-between">
                    <span className="text-charcoal-400">Name:</span>
                    <span className="font-semibold text-charcoal-900">{booking.user?.name || currentUser?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-charcoal-400">Email:</span>
                    <span>{booking.user?.email || currentUser?.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-charcoal-400">Phone:</span>
                    <span>{booking.user?.phone || '+91 98765 43210'}</span>
                  </div>
                </div>
              </div>

              {/* Price Breakdown */}
              <div>
                <h4 className="font-serif text-base font-bold text-charcoal-900 mb-4">Payment Summary</h4>
                <div className="space-y-2.5 text-xs text-charcoal-600 bg-charcoal-50 p-4 rounded border border-charcoal-200/40">
                  <div className="flex justify-between">
                    <span>Suite Rate ({nights} Nights × ₹{room.price || 0})</span>
                    <span>₹{booking.totalAmount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Payment Status</span>
                    <span className={`font-bold uppercase ${booking.paymentStatus === 'paid' ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {booking.paymentStatus}
                    </span>
                  </div>
                  {booking.razorpayPaymentId && (
                    <div className="flex justify-between font-mono text-[11px] pt-1">
                      <span className="text-charcoal-400">Razorpay Payment ID</span>
                      <span className="text-charcoal-900 font-bold">{booking.razorpayPaymentId}</span>
                    </div>
                  )}
                  {booking.razorpayOrderId && (
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="text-charcoal-400">Razorpay Order ID</span>
                      <span className="text-charcoal-700">{booking.razorpayOrderId}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-charcoal-200 text-sm font-bold text-charcoal-900">
                    <span>Total Amount</span>
                    <span className="text-gold-600 font-serif text-lg">₹{booking.totalAmount}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-charcoal-100">
              <Link
                to={isAdmin ? '/admin/bookings' : '/dashboard'}
                className="w-full sm:w-auto border border-charcoal-200 hover:border-charcoal-800 text-charcoal-800 px-6 py-3 text-xs uppercase tracking-widest font-bold text-center transition-colors"
              >
                Return to {isAdmin ? 'Admin Portal' : 'Dashboard'}
              </Link>

              <div className="flex items-center gap-4 w-full sm:w-auto">
                {canPay && (
                  <button
                    onClick={handlePayNow}
                    disabled={isPaying}
                    className="w-full sm:w-auto bg-gold-500 hover:bg-gold-600 text-charcoal-900 px-6 py-3 text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shadow"
                  >
                    {isPaying ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-charcoal-900" />
                        <span>Opening Razorpay...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>Pay with Razorpay Now (₹{booking.totalAmount})</span>
                      </>
                    )}
                  </button>
                )}

                {canCancel && (
                  <button
                    onClick={handleCancel}
                    disabled={isCancelling}
                    className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white px-6 py-3 text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isCancelling ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Cancelling...</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel Reservation</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
