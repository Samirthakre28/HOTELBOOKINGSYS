import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit3, Trash2, Check, X, AlertCircle, 
  Loader2, RefreshCw, Search, ToggleLeft, ToggleRight, 
  Eye, SlidersHorizontal, BedDouble, Image as ImageIcon 
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import { 
  getRooms, 
  createRoom, 
  updateRoom, 
  deleteRoom 
} from '../../services/roomService';

const ROOM_TYPES = ['Deluxe', 'Executive', 'Suite', 'Presidential', 'Family', 'Penthouse'];
const STATUS_OPTIONS = ['available', 'unavailable'];

const initialFormState = {
  name: '',
  description: '',
  price: '',
  roomType: 'Deluxe',
  capacity: '2',
  size: '50 m²',
  view: 'Panoramic Scenery',
  amenities: 'King Bed, Balcony, High-speed Wi-Fi, Smart TV, Rain Shower, Espresso Machine',
  images: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
  status: 'available',
};

export default function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentRoomId, setCurrentRoomId] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete confirmation modal state
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Fetch all rooms
  const fetchRooms = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getRooms();
      setRooms(response.data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch rooms from backend.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setCurrentRoomId(null);
    setFormData(initialFormState);
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (room) => {
    setIsEditing(true);
    setCurrentRoomId(room._id || room.id);
    setFormData({
      name: room.name || '',
      description: room.description || '',
      price: room.price !== undefined ? room.price.toString() : '',
      roomType: room.roomType || room.type || 'Deluxe',
      capacity: room.capacity !== undefined ? room.capacity.toString() : '2',
      size: room.size || '',
      view: room.view || '',
      amenities: Array.isArray(room.amenities) ? room.amenities.join(', ') : (room.amenities || ''),
      images: Array.isArray(room.images) ? room.images.join('\n') : (room.images || ''),
      status: room.status || 'available',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Room name is required';
    if (!formData.description.trim()) errors.description = 'Description is required';
    
    if (!formData.price || isNaN(formData.price) || Number(formData.price) < 0) {
      errors.price = 'Valid positive price per night is required';
    }
    
    if (!formData.capacity || isNaN(formData.capacity) || Number(formData.capacity) < 1) {
      errors.capacity = 'Capacity must be at least 1 guest';
    }

    if (!formData.roomType) errors.roomType = 'Room type is required';
    if (!formData.status) errors.status = 'Status is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle Form Submit (Create or Update)
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      roomType: formData.roomType,
      capacity: Number(formData.capacity),
      size: formData.size.trim(),
      view: formData.view.trim(),
      amenities: formData.amenities
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      images: formData.images
        .split('\n')
        .map((img) => img.trim())
        .filter(Boolean),
      status: formData.status,
    };

    try {
      if (isEditing) {
        const res = await updateRoom(currentRoomId, payload);
        // Update local state without full reload
        setRooms((prev) =>
          prev.map((r) => ((r._id || r.id) === currentRoomId ? res.data : r))
        );
        showNotification(`Room "${res.data.name}" updated successfully.`);
      } else {
        const res = await createRoom(payload);
        // Prepend new room to local state
        setRooms((prev) => [res.data, ...prev]);
        showNotification(`Room "${res.data.name}" created successfully.`);
      }
      setIsModalOpen(false);
    } catch (err) {
      showNotification(err.message || 'Failed to save room.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Toggle Status (Available / Unavailable)
  const handleToggleStatus = async (room) => {
    const rId = room._id || room.id;
    const nextStatus = room.status === 'available' ? 'unavailable' : 'available';

    try {
      const res = await updateRoom(rId, { status: nextStatus });
      setRooms((prev) =>
        prev.map((r) => ((r._id || r.id) === rId ? { ...r, status: nextStatus } : r))
      );
      showNotification(`Room marked as ${nextStatus}.`);
    } catch (err) {
      showNotification(err.message || 'Failed to update status.', 'error');
    }
  };

  // Delete Room Action
  const handleDeleteRoom = async () => {
    if (!deleteConfirmId) return;

    setIsDeleting(true);
    try {
      await deleteRoom(deleteConfirmId);
      setRooms((prev) => prev.filter((r) => (r._id || r.id) !== deleteConfirmId));
      showNotification('Room deleted successfully.');
      setDeleteConfirmId(null);
    } catch (err) {
      showNotification(err.message || 'Failed to delete room.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered rooms
  const filteredRooms = rooms.filter((room) => {
    const rType = room.roomType || room.type || '';
    const matchSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchType = typeFilter === 'All' || rType === typeFilter;
    const matchStatus = statusFilter === 'All' || room.status === statusFilter;

    return matchSearch && matchType && matchStatus;
  });

  return (
    <AdminLayout activeTab="rooms">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-lg shadow-xl text-xs font-semibold uppercase tracking-wider flex items-center gap-2 transition-all ${
            notification.type === 'error'
              ? 'bg-red-600 text-white'
              : 'bg-charcoal-900 text-gold-300 border border-gold-500/40'
          }`}
        >
          {notification.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-200" />
          ) : (
            <Check className="w-4 h-4 text-gold-400" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-[10px] tracking-[0.25em] font-sans uppercase font-bold text-gold-600 block mb-1">
            Inventory & Rates
          </span>
          <h1 className="font-serif text-3xl font-light text-charcoal-900">
            Room Management
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchRooms}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs uppercase tracking-wider font-bold text-charcoal-700 bg-white border border-charcoal-200 hover:bg-charcoal-50 transition-colors rounded shadow-sm cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 bg-gold-500 hover:bg-gold-600 text-charcoal-900 px-5 py-2.5 text-xs uppercase tracking-widest font-bold shadow-md rounded transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add New Room
          </button>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white border border-charcoal-200/70 p-4 rounded-lg shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by room name or keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-charcoal-50 border border-charcoal-200/80 pl-9 pr-4 py-2 text-xs text-charcoal-800 rounded focus:outline-none focus:border-gold-500"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-charcoal-50 border border-charcoal-200/80 px-3 py-2 text-xs text-charcoal-800 rounded focus:outline-none focus:border-gold-500 uppercase tracking-wider font-semibold cursor-pointer"
          >
            <option value="All">All Types</option>
            {ROOM_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-charcoal-50 border border-charcoal-200/80 px-3 py-2 text-xs text-charcoal-800 rounded focus:outline-none focus:border-gold-500 uppercase tracking-wider font-semibold cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="available">Available Only</option>
            <option value="unavailable">Unavailable Only</option>
          </select>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-charcoal-200/70 rounded-lg shadow-sm">
          <Loader2 className="w-10 h-10 text-gold-500 animate-spin mb-4" />
          <p className="text-xs uppercase tracking-wider font-bold text-charcoal-500">Loading Residences...</p>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="text-center py-16 px-6 bg-white border border-red-200 rounded-lg shadow-sm">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="font-serif text-xl text-charcoal-900 mb-2">Failed to Load Rooms</h3>
          <p className="text-xs text-charcoal-500 mb-6">{error}</p>
          <button
            onClick={fetchRooms}
            className="bg-charcoal-900 text-white px-5 py-2.5 text-xs uppercase tracking-wider font-bold rounded"
          >
            Retry
          </button>
        </div>
      )}

      {/* Rooms Table */}
      {!isLoading && !error && (
        <div className="bg-white border border-charcoal-200/70 rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-charcoal-50 border-b border-charcoal-200/70 text-charcoal-500 uppercase tracking-widest text-[10px] font-bold">
                <tr>
                  <th className="px-6 py-4">Residence</th>
                  <th className="px-4 py-4">Type</th>
                  <th className="px-4 py-4">Nightly Rate</th>
                  <th className="px-4 py-4">Capacity</th>
                  <th className="px-4 py-4">Availability</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-100">
                {filteredRooms.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-charcoal-400">
                      No rooms match the criteria.
                    </td>
                  </tr>
                ) : (
                  filteredRooms.map((room) => {
                    const rId = room._id || room.id;
                    const rImg = (room.images && room.images.length > 0) ? room.images[0] : '';
                    const rType = room.roomType || room.type || 'Deluxe';
                    const isAvailable = room.status === 'available';

                    return (
                      <tr key={rId} className="hover:bg-charcoal-50/60 transition-colors">
                        {/* Residence Info */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {rImg ? (
                              <img
                                src={rImg}
                                alt={room.name}
                                className="w-14 h-14 object-cover rounded border border-charcoal-200 shrink-0"
                              />
                            ) : (
                              <div className="w-14 h-14 bg-charcoal-100 rounded flex items-center justify-center text-charcoal-400 shrink-0">
                                <ImageIcon className="w-6 h-6" />
                              </div>
                            )}
                            <div className="min-w-0 max-w-xs">
                              <h4 className="font-semibold text-charcoal-900 text-sm truncate">{room.name}</h4>
                              <p className="text-[11px] text-charcoal-400 truncate">{room.view} • {room.size}</p>
                              <span className="text-[9px] text-charcoal-400 font-mono">ID: {rId}</span>
                            </div>
                          </div>
                        </td>

                        {/* Type */}
                        <td className="px-4 py-4">
                          <span className="bg-gold-50 text-gold-700 border border-gold-200/50 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider">
                            {rType}
                          </span>
                        </td>

                        {/* Price */}
                        <td className="px-4 py-4 font-serif font-bold text-sm text-charcoal-900">
                          ₹{room.price} <span className="text-[10px] text-charcoal-400 font-sans font-normal">/ night</span>
                        </td>

                        {/* Capacity */}
                        <td className="px-4 py-4 text-charcoal-600 font-medium">
                          {room.capacity} Guest{room.capacity > 1 ? 's' : ''}
                        </td>

                        {/* Status Toggle */}
                        <td className="px-4 py-4">
                          <button
                            onClick={() => handleToggleStatus(room)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer ${
                              isAvailable
                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                            }`}
                            title="Click to toggle availability"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${isAvailable ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                            <span>{room.status}</span>
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => handleOpenEditModal(room)}
                              className="p-1.5 text-charcoal-600 hover:text-gold-600 hover:bg-gold-50 border border-charcoal-200 rounded transition-colors cursor-pointer"
                              title="Edit Room"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(rId)}
                              className="p-1.5 text-charcoal-600 hover:text-rose-600 hover:bg-rose-50 border border-charcoal-200 rounded transition-colors cursor-pointer"
                              title="Delete Room"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="bg-charcoal-50 px-6 py-3 border-t border-charcoal-200/70 text-xs text-charcoal-500 flex justify-between items-center">
            <span>Showing {filteredRooms.length} of {rooms.length} total rooms</span>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="bg-white border border-charcoal-200 rounded-lg max-w-2xl w-full p-6 md:p-8 shadow-2xl my-8 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-charcoal-100">
              <div>
                <span className="text-[10px] tracking-widest uppercase font-bold text-gold-600 block">
                  {isEditing ? 'Update Property' : 'New Residence'}
                </span>
                <h3 className="font-serif text-2xl font-light text-charcoal-900">
                  {isEditing ? 'Edit Room Details' : 'Add New Room'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-charcoal-400 hover:text-charcoal-900 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-5">
              {/* Room Name */}
              <div className="flex flex-col space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                  Room Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="E.g., Royal Horizon Vista Suite"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`bg-charcoal-50 border px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500 ${
                    formErrors.name ? 'border-red-400' : 'border-charcoal-200'
                  }`}
                />
                {formErrors.name && <span className="text-[10px] text-red-500">{formErrors.name}</span>}
              </div>

              {/* Description */}
              <div className="flex flex-col space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows="3"
                  placeholder="Detailed description of the sanctuary..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={`bg-charcoal-50 border px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500 ${
                    formErrors.description ? 'border-red-400' : 'border-charcoal-200'
                  }`}
                />
                {formErrors.description && <span className="text-[10px] text-red-500">{formErrors.description}</span>}
              </div>

              {/* Price, Room Type, Capacity Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Price */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                    Price / Night (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder="450"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className={`bg-charcoal-50 border px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500 ${
                      formErrors.price ? 'border-red-400' : 'border-charcoal-200'
                    }`}
                  />
                  {formErrors.price && <span className="text-[10px] text-red-500">{formErrors.price}</span>}
                </div>

                {/* Room Type */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                    Room Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.roomType}
                    onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                    className="bg-charcoal-50 border border-charcoal-200 px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500 cursor-pointer font-semibold uppercase tracking-wider"
                  >
                    {ROOM_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                {/* Capacity */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                    Capacity (Guests) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    className={`bg-charcoal-50 border px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500 ${
                      formErrors.capacity ? 'border-red-400' : 'border-charcoal-200'
                    }`}
                  />
                  {formErrors.capacity && <span className="text-[10px] text-red-500">{formErrors.capacity}</span>}
                </div>
              </div>

              {/* Status, Size, View */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Status */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                    Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="bg-charcoal-50 border border-charcoal-200 px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500 cursor-pointer font-semibold uppercase tracking-wider"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Size */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                    Size
                  </label>
                  <input
                    type="text"
                    placeholder="E.g., 65 m²"
                    value={formData.size}
                    onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                    className="bg-charcoal-50 border border-charcoal-200 px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500"
                  />
                </div>

                {/* View */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                    Scenery / View
                  </label>
                  <input
                    type="text"
                    placeholder="E.g., Coastal Ocean Vista"
                    value={formData.view}
                    onChange={(e) => setFormData({ ...formData, view: e.target.value })}
                    className="bg-charcoal-50 border border-charcoal-200 px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>

              {/* Amenities (Comma separated) */}
              <div className="flex flex-col space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                  Amenities (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="King Bed, Rain Shower, Balcony, Espresso Machine, Wi-Fi"
                  value={formData.amenities}
                  onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
                  className="bg-charcoal-50 border border-charcoal-200 px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500"
                />
              </div>

              {/* Images (URLs per line) */}
              <div className="flex flex-col space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                  Image URLs (one URL per line)
                </label>
                <textarea
                  rows="3"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.images}
                  onChange={(e) => setFormData({ ...formData, images: e.target.value })}
                  className="bg-charcoal-50 border border-charcoal-200 px-3 py-2 text-xs font-mono rounded text-charcoal-900 focus:outline-none focus:border-gold-500"
                />
              </div>

              {/* Modal Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-charcoal-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 text-xs uppercase tracking-wider font-bold text-charcoal-700 bg-charcoal-100 hover:bg-charcoal-200 rounded transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 text-xs uppercase tracking-widest font-bold text-charcoal-900 bg-gold-500 hover:bg-gold-600 rounded shadow transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>{isEditing ? 'Save Changes' : 'Create Room'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-charcoal-200 rounded-lg max-w-md w-full p-6 text-center shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4 border border-rose-100">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl text-charcoal-900 mb-2">Delete Residence?</h3>
            <p className="text-xs text-charcoal-500 mb-6 leading-relaxed">
              Are you sure you want to delete this room from the database? This action cannot be undone.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-5 py-2.5 text-xs uppercase tracking-wider font-bold text-charcoal-700 bg-charcoal-100 hover:bg-charcoal-200 rounded transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteRoom}
                disabled={isDeleting}
                className="px-6 py-2.5 text-xs uppercase tracking-widest font-bold text-white bg-rose-600 hover:bg-rose-700 rounded shadow transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Yes, Delete</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
