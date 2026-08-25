import API from './api';

/**
 * Create a new service appointment (trusted price calculated on server)
 * @param {Object} appointmentData - { serviceId, date, time, guests, notes }
 * @returns {Promise<Object>}
 */
export const createAppointment = async (appointmentData) => {
  const response = await API.post('/appointments', appointmentData);
  return response.data;
};

/**
 * Check real-time slot availability for a service
 * @param {string} serviceId
 * @param {string} date
 * @param {string} time
 * @returns {Promise<Object>}
 */
export const checkAppointmentAvailability = async (serviceId, date, time) => {
  const response = await API.get('/appointments/check-availability', {
    params: { serviceId, date, time },
  });
  return response.data;
};

/**
 * Fetch all appointments belonging to the currently logged in user
 * @returns {Promise<Object>}
 */
export const getMyAppointments = async () => {
  const response = await API.get('/appointments/my');
  return response.data;
};

/**
 * Fetch a single appointment record by ID (owner or admin)
 * @param {string} id
 * @returns {Promise<Object>}
 */
export const getAppointmentById = async (id) => {
  const response = await API.get(`/appointments/${id}`);
  return response.data;
};

/**
 * Cancel a user's own appointment (soft cancel)
 * @param {string} id
 * @returns {Promise<Object>}
 */
export const cancelAppointment = async (id) => {
  const response = await API.patch(`/appointments/${id}/cancel`);
  return response.data;
};

/**
 * Admin: Get all customer appointments
 * @returns {Promise<Object>}
 */
export const getAdminAppointments = async () => {
  const response = await API.get('/admin/appointments');
  return response.data;
};

/**
 * Admin: Update an appointment's status
 * @param {string} id
 * @param {string} status - 'pending' | 'confirmed' | 'cancelled' | 'completed'
 * @returns {Promise<Object>}
 */
export const updateAppointmentStatusAdmin = async (id, status) => {
  const response = await API.patch(`/admin/appointments/${id}/status`, { status });
  return response.data;
};

export default {
  createAppointment,
  checkAppointmentAvailability,
  getMyAppointments,
  getAppointmentById,
  cancelAppointment,
  getAdminAppointments,
  updateAppointmentStatusAdmin,
};
