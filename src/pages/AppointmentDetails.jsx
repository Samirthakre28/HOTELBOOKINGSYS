import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Calendar, Clock, Users, ShieldCheck, 
  Sparkles, Loader2, AlertCircle, RefreshCw, 
  CheckCircle2, XCircle, FileText, Lock 
} from 'lucide-react';
import { getAppointmentById, cancelAppointment } from '../services/appointmentService';
import { 
  createAppointmentPaymentOrder, 
  verifyPayment, 
  launchRazorpayCheckout 
} from '../services/paymentService';
import { useAuth } from '../context/AuthContext';

export default function AppointmentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, isAdmin } = useAuth();

  const [appointment, setAppointment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  const fetchAppointment = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getAppointmentById(id);
      if (response && response.data) {
        setAppointment(response.data);
      } else {
        setError('Appointment record not found.');
      }
    } catch (err) {
      setError(err.message || 'Unable to retrieve appointment voucher.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    if (id) {
      fetchAppointment();
    }
  }, [id]);

  const handlePayNow = async () => {
    if (!appointment) return;
    setIsPaying(true);
    setActionMessage(null);
    try {
      const orderRes = await createAppointmentPaymentOrder(appointment._id);
      const { order, keyId } = orderRes;

      await launchRazorpayCheckout({
        order,
        keyId,
        title: `Aurelia Spa - ${appointment.service?.name || 'Experience'}`,
        description: `Service Appointment Payment (ID: #${appointment._id.slice(-8).toUpperCase()})`,
        prefill: {
          name: appointment.user?.name || currentUser?.name || '',
          email: appointment.user?.email || currentUser?.email || '',
          contact: appointment.user?.phone || currentUser?.phone || '',
        },
        onSuccess: async (razorpayResponse) => {
          try {
            const verifyRes = await verifyPayment({
              razorpay_order_id: razorpayResponse.razorpay_order_id,
              razorpay_payment_id: razorpayResponse.razorpay_payment_id,
              razorpay_signature: razorpayResponse.razorpay_signature,
              appointmentId: appointment._id,
            });

            if (verifyRes.success) {
              setActionMessage({ type: 'success', text: 'Appointment payment verified successfully with Razorpay!' });
              fetchAppointment();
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
    const confirmCancel = window.confirm('Are you sure you want to cancel this service appointment?');
    if (!confirmCancel) return;

    setIsCancelling(true);
    setActionMessage(null);
    try {
      const response = await cancelAppointment(id);
      if (response && response.data) {
        setAppointment(response.data);
        setActionMessage({ type: 'success', text: 'Appointment has been cancelled.' });
      }
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message || 'Unable to cancel appointment.' });
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-[73px] bg-charcoal-50 flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-gold-500 animate-spin mb-4" />
        <p className="font-serif text-charcoal-800 text-sm tracking-wider uppercase">Loading Appointment Details...</p>
      </div>
    );
  }

  if (error || !appointment) {
    return (
      <div className="min-h-screen pt-[73px] bg-charcoal-50 flex items-center justify-center p-6">
        <div className="bg-white border border-charcoal-200/50 rounded-lg p-8 max-w-md w-full text-center shadow-sm">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="font-serif text-2xl text-charcoal-900 mb-2">Appointment Not Found</h2>
          <p className="text-xs text-charcoal-500 mb-6">{error || 'The requested appointment record does not exist or you do not have permission to view it.'}</p>
          <div className="flex justify-center gap-4">
            <button
              onClick={fetchAppointment}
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

  const service = appointment.service || {};
  const serviceImg = service.image || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80';
  const appDate = new Date(appointment.date);
  const canCancel = appointment.appointmentStatus === 'pending' || appointment.appointmentStatus === 'confirmed';
  const canPay = appointment.paymentStatus === 'unpaid' && appointment.appointmentStatus !== 'cancelled';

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
            to={isAdmin ? '/admin/appointments' : '/dashboard'}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-charcoal-500 hover:text-gold-500 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isAdmin ? 'Back to Admin Appointments' : 'Back to My Dashboard'}</span>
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

        {/* Main Appointment Card */}
        <div className="bg-white border border-charcoal-200/50 rounded-lg shadow-sm overflow-hidden">
          {/* Header Banner */}
          <div className="bg-charcoal-900 text-white p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] tracking-[0.3em] font-sans uppercase font-bold text-gold-400 block mb-1">
                Official Appointment Voucher
              </span>
              <h1 className="font-serif text-2xl md:text-3xl font-light">
                Appointment #{appointment._id?.slice(-8).toUpperCase()}
              </h1>
              <p className="text-xs text-charcoal-300 mt-1">Booked on {new Date(appointment.createdAt).toLocaleDateString()} at {new Date(appointment.createdAt).toLocaleTimeString()}</p>
            </div>
            <div className="flex items-center gap-3">
              {getStatusBadge(appointment.appointmentStatus)}
              <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded border ${
                appointment.paymentStatus === 'paid'
                  ? 'bg-emerald-800 text-emerald-100 border-emerald-600'
                  : 'bg-amber-800/80 text-amber-200 border-amber-600'
              }`}>
                Payment: {appointment.paymentStatus}
              </span>
            </div>
          </div>

          <div className="p-6 md:p-10 space-y-8">
            {/* Service Overview Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-charcoal-50/70 border border-charcoal-200/40 rounded-lg">
              <div className="h-40 rounded-md overflow-hidden md:col-span-1">
                <img src={serviceImg} alt={service.name} className="w-full h-full object-cover" />
              </div>
              <div className="md:col-span-2 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-gold-600 font-bold block mb-1">{service.category || 'Spa'} Experience</span>
                  <h3 className="font-serif text-2xl font-bold text-charcoal-900 mb-2">{service.name}</h3>
                  <p className="text-xs text-charcoal-500 line-clamp-2 leading-relaxed">{service.description}</p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-charcoal-200/40 text-xs text-charcoal-600">
                  <span>Rate: ₹{service.price} / Person</span>
                  <span>Duration: {service.duration || '60 Mins'}</span>
                </div>
              </div>
            </div>

            {/* Schedule Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-4 bg-white border border-charcoal-200/60 rounded">
                <div className="flex items-center gap-2 text-gold-500 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="text-[10px] uppercase font-bold text-charcoal-400">Date</span>
                </div>
                <p className="font-semibold text-charcoal-900 text-sm">{appDate.toLocaleDateString()}</p>
                <p className="text-[10px] text-charcoal-400">Scheduled Date</p>
              </div>

              <div className="p-4 bg-white border border-charcoal-200/60 rounded">
                <div className="flex items-center gap-2 text-gold-500 mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-[10px] uppercase font-bold text-charcoal-400">Time Slot</span>
                </div>
                <p className="font-semibold text-charcoal-900 text-sm">{appointment.time} hrs</p>
                <p className="text-[10px] text-charcoal-400">Appointment Time</p>
              </div>

              <div className="p-4 bg-white border border-charcoal-200/60 rounded">
                <div className="flex items-center gap-2 text-gold-500 mb-1">
                  <Users className="w-4 h-4" />
                  <span className="text-[10px] uppercase font-bold text-charcoal-400">Party Size</span>
                </div>
                <p className="font-semibold text-charcoal-900 text-sm">{appointment.guests} Guest(s)</p>
                <p className="text-[10px] text-charcoal-400">Reserved Capacity</p>
              </div>

              <div className="p-4 bg-white border border-charcoal-200/60 rounded">
                <div className="flex items-center gap-2 text-gold-500 mb-1">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-[10px] uppercase font-bold text-charcoal-400">Duration</span>
                </div>
                <p className="font-semibold text-charcoal-900 text-sm">{service.duration || '60 Mins'}</p>
                <p className="text-[10px] text-charcoal-400">Session Length</p>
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
                    <span className="font-semibold text-charcoal-900">{appointment.user?.name || currentUser?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-charcoal-400">Email:</span>
                    <span>{appointment.user?.email || currentUser?.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-charcoal-400">Phone:</span>
                    <span>{appointment.user?.phone || '+91 98765 43210'}</span>
                  </div>
                  {appointment.notes && (
                    <div className="pt-2 border-t border-charcoal-200/40">
                      <span className="text-charcoal-400 block mb-0.5">Special Requests:</span>
                      <p className="italic text-charcoal-700 bg-white p-2 rounded border border-charcoal-100">{appointment.notes}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Price Breakdown */}
              <div>
                <h4 className="font-serif text-base font-bold text-charcoal-900 mb-4">Payment Summary</h4>
                <div className="space-y-2.5 text-xs text-charcoal-600 bg-charcoal-50 p-4 rounded border border-charcoal-200/40">
                  <div className="flex justify-between">
                    <span>Service Rate (₹{service.price || 0} × {appointment.guests} Guests)</span>
                    <span>₹{appointment.totalAmount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Payment Status</span>
                    <span className={`font-bold uppercase ${appointment.paymentStatus === 'paid' ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {appointment.paymentStatus}
                    </span>
                  </div>
                  {appointment.razorpayPaymentId && (
                    <div className="flex justify-between font-mono text-[11px] pt-1">
                      <span className="text-charcoal-400">Razorpay Payment ID</span>
                      <span className="text-charcoal-900 font-bold">{appointment.razorpayPaymentId}</span>
                    </div>
                  )}
                  {appointment.razorpayOrderId && (
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="text-charcoal-400">Razorpay Order ID</span>
                      <span className="text-charcoal-700">{appointment.razorpayOrderId}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-charcoal-200 text-sm font-bold text-charcoal-900">
                    <span>Total Amount</span>
                    <span className="text-gold-600 font-serif text-lg">₹{appointment.totalAmount}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-charcoal-100">
              <Link
                to={isAdmin ? '/admin/appointments' : '/dashboard'}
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
                        <span>Pay with Razorpay Now (₹{appointment.totalAmount})</span>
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
                        <span>Cancel Appointment</span>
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
