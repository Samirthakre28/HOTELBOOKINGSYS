import API from './api';

/**
 * Fetch all rooms from the backend with optional query parameters
 * @param {Object} params - Query filters (roomType, status, minPrice, maxPrice, capacity)
 * @returns {Promise<Object>} - API response containing success, count, and data
 */
export const getRooms = async (params = {}) => {
  const response = await API.get('/rooms', { params });
  return response.data;
};

/**
 * Fetch a single room by its ID
 * @param {string} id - MongoDB Room ID
 * @returns {Promise<Object>} - API response containing success and room data
 */
export const getRoomById = async (id) => {
  const response = await API.get(`/rooms/${id}`);
  return response.data;
};

/**
 * Create a new room
 * @param {Object} roomData - New room attributes
 * @returns {Promise<Object>} - API response containing created room
 */
export const createRoom = async (roomData) => {
  const response = await API.post('/rooms', roomData);
  return response.data;
};

/**
 * Update an existing room
 * @param {string} id - Room ID
 * @param {Object} roomData - Updated attributes
 * @returns {Promise<Object>} - API response containing updated room
 */
export const updateRoom = async (id, roomData) => {
  const response = await API.put(`/rooms/${id}`, roomData);
  return response.data;
};

/**
 * Delete a room
 * @param {string} id - Room ID
 * @returns {Promise<Object>} - API response
 */
export const deleteRoom = async (id) => {
  const response = await API.delete(`/rooms/${id}`);
  return response.data;
};

export default {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
};
