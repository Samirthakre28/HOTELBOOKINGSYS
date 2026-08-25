import API from './api';

/**
 * Fetch all hotel services from the backend with optional query parameters
 * @param {Object} params - Query filters (category, status, minPrice, maxPrice)
 * @returns {Promise<Object>} - API response containing success, count, and data
 */
export const getServices = async (params = {}) => {
  const response = await API.get('/services', { params });
  return response.data;
};

/**
 * Fetch a single hotel service by its ID
 * @param {string} id - MongoDB Service ID
 * @returns {Promise<Object>} - API response containing success and service data
 */
export const getServiceById = async (id) => {
  const response = await API.get(`/services/${id}`);
  return response.data;
};

/**
 * Create a new hotel service
 * @param {Object} serviceData - New service attributes
 * @returns {Promise<Object>} - API response containing created service
 */
export const createService = async (serviceData) => {
  const response = await API.post('/services', serviceData);
  return response.data;
};

/**
 * Update an existing hotel service
 * @param {string} id - Service ID
 * @param {Object} serviceData - Updated attributes
 * @returns {Promise<Object>} - API response containing updated service
 */
export const updateService = async (id, serviceData) => {
  const response = await API.put(`/services/${id}`, serviceData);
  return response.data;
};

/**
 * Delete a hotel service
 * @param {string} id - Service ID
 * @returns {Promise<Object>} - API response
 */
export const deleteService = async (id) => {
  const response = await API.delete(`/services/${id}`);
  return response.data;
};

export default {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
