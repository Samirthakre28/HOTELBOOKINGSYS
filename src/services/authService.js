import API from './api';

/**
 * Register a new user profile
 * @param {Object} userData - { name, email, password, phone }
 * @returns {Promise<Object>} API response
 */
export const register = async (userData) => {
  const response = await API.post('/auth/register', userData);
  return response.data;
};

/**
 * Customer Log in with email and password
 * @param {Object} credentials - { email, password }
 * @returns {Promise<Object>} API response
 */
export const login = async (credentials) => {
  const response = await API.post('/auth/login', credentials);
  return response.data;
};

/**
 * Dedicated Owner/Admin Log in with role verification
 * @param {Object} credentials - { email, password }
 * @returns {Promise<Object>} API response
 */
export const ownerLogin = async (credentials) => {
  const response = await API.post('/auth/owner-login', credentials);
  return response.data;
};

/**
 * Log out and clear server cookie session
 * @returns {Promise<Object>} API response
 */
export const logout = async () => {
  const response = await API.post('/auth/logout');
  return response.data;
};

/**
 * Fetch current authenticated user profile
 * @returns {Promise<Object>} API response
 */
export const getMe = async () => {
  const response = await API.get('/auth/me');
  return response.data;
};

/**
 * Fetch all registered customers and stats (Admin only)
 * @returns {Promise<Object>} API response
 */
export const getCustomersAdmin = async () => {
  const response = await API.get('/admin/customers');
  return response.data;
};

export default {
  register,
  login,
  ownerLogin,
  logout,
  getMe,
  getCustomersAdmin,
};

