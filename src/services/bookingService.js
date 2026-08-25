import API from './api';

/**
 * Create a new room booking (trusted price calculation done on server)
 * @param {Object} bookingData - { roomId, checkIn, checkOut, guests }
 * @returns {Promise<Object>}
 */
export const createBooking = async (bookingData) => {
  const response = await API.post('/bookings', bookingData);
  return response.data;
};

/**
 * Check real-time room availability for a date range
 * @param {string} roomId
 * @param {string} checkIn
 * @param {string} checkOut
 * @returns {Promise<Object>}
 */
export const checkAvailability = async (roomId, checkIn, checkOut) => {
  const response = await API.get('/bookings/check-availability', {
    params: { roomId, checkIn, checkOut },
  });
  return response.data;
};

/**
 * Fetch all bookings belonging to the currently logged in user
 * @returns {Promise<Object>}
 */
export const getMyBookings = async () => {
  const response = await API.get('/bookings/my');
  return response.data;
};

/**
 * Fetch a single booking record by ID (owner or admin)
 * @param {string} id
 * @returns {Promise<Object>}
 */
export const getBookingById = async (id) => {
  const response = await API.get(`/bookings/${id}`);
  return response.data;
};

/**
 * Cancel a user's own booking (soft cancel)
 * @param {string} id
 * @returns {Promise<Object>}
 */
export const cancelBooking = async (id) => {
  const response = await API.patch(`/bookings/${id}/cancel`);
  return response.data;
};

/**
 * Admin: Get all customer bookings
 * @returns {Promise<Object>}
 */
export const getAllBookingsAdmin = async () => {
  const response = await API.get('/admin/bookings');
  return response.data;
};

/**
 * Admin: Update a booking's status
 * @param {string} id
 * @param {string} status - 'pending' | 'confirmed' | 'cancelled' | 'completed'
 * @returns {Promise<Object>}
 */
export const updateBookingStatusAdmin = async (id, status) => {
  const response = await API.patch(`/admin/bookings/${id}/status`, { status });
  return response.data;
};

export default {
  createBooking,
  checkAvailability,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAllBookingsAdmin,
  updateBookingStatusAdmin,
};
