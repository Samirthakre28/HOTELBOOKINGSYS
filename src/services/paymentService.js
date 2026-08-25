import API from './api';

/**
 * Dynamically loads the official Razorpay Checkout SDK
 * @returns {Promise<boolean>} Resolves true when loaded, false on error
 */
export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

/**
 * Fetch public Razorpay Key ID from backend
 * @returns {Promise<Object>}
 */
export const getRazorpayKey = async () => {
  const response = await API.get('/payments/key');
  return response.data;
};

/**
 * Create a Razorpay Order for a room booking
 * @param {string} bookingId
 * @returns {Promise<Object>}
 */
export const createBookingPaymentOrder = async (bookingId) => {
  const response = await API.post(`/payments/booking/${bookingId}/order`);
  return response.data;
};

/**
 * Create a Razorpay Order for a service appointment
 * @param {string} appointmentId
 * @returns {Promise<Object>}
 */
export const createAppointmentPaymentOrder = async (appointmentId) => {
  const response = await API.post(`/payments/appointment/${appointmentId}/order`);
  return response.data;
};

/**
 * Send Razorpay payment credentials to server for cryptographic signature verification
 * @param {Object} paymentData - { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId, appointmentId }
 * @returns {Promise<Object>}
 */
export const verifyPayment = async (paymentData) => {
  const response = await API.post('/payments/verify', paymentData);
  return response.data;
};

/**
 * Full Razorpay Checkout Orchestrator
 * @param {Object} params
 * @param {Object} params.order - Razorpay order object
 * @param {string} params.keyId - Public Razorpay Key ID
 * @param {Object} params.prefill - { name, email, contact }
 * @param {string} params.title - Name of the hotel sanctuary/service
 * @param {string} params.description - Brief description
 * @param {Function} params.onSuccess - Callback on payment success with signature response
 * @param {Function} params.onDismiss - Callback when user closes Razorpay modal
 * @param {Function} params.onError - Callback on payment error
 */
export const launchRazorpayCheckout = async ({
  order,
  keyId,
  prefill = {},
  title = 'Aurelia Grand Luxury Hotel',
  description = 'Sanctuary Reservation Payment',
  onSuccess,
  onDismiss,
  onError,
}) => {
  const isLoaded = await loadRazorpayScript();
  if (!isLoaded || !window.Razorpay) {
    if (onError) onError(new Error('Razorpay SDK failed to load. Please check your internet connection.'));
    return;
  }

  const options = {
    key: keyId || 'rzp_test_1DP5mmOlF5G5ag',
    amount: order.amount,
    currency: order.currency || 'INR',
    name: title,
    description: description,
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=200&q=80',
    order_id: order.id,
    handler: async function (response) {
      if (onSuccess) {
        onSuccess(response);
      }
    },
    prefill: {
      name: prefill.name || '',
      email: prefill.email || '',
      contact: prefill.contact || '',
    },
    theme: {
      color: '#BFA054', // Aurelia Luxury Gold
    },
    modal: {
      ondismiss: function () {
        if (onDismiss) onDismiss();
      },
    },
  };

  const razorpay = new window.Razorpay(options);
  razorpay.on('payment.failed', function (response) {
    if (onError) {
      onError(response.error || new Error('Payment transaction failed'));
    }
  });
  razorpay.open();
};

export default {
  loadRazorpayScript,
  getRazorpayKey,
  createBookingPaymentOrder,
  createAppointmentPaymentOrder,
  verifyPayment,
  launchRazorpayCheckout,
};
