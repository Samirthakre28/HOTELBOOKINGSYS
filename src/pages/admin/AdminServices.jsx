import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit3, Trash2, Check, X, AlertCircle, 
  Loader2, RefreshCw, Search, Sparkles, Image as ImageIcon 
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import { 
  getServices, 
  createService, 
  updateService, 
  deleteService 
} from '../../services/serviceService';

const CATEGORIES = ['Spa', 'Restaurant', 'Conference', 'Events', 'Transport'];
const STATUS_OPTIONS = ['active', 'inactive'];

const initialFormState = {
  name: '',
  description: '',
  price: '',
  image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
  category: 'Spa',
  duration: '60 Minutes',
  amenities: 'Organic Oils, Private Bath, Herbal Refreshments',
  status: 'active',
};

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentServiceId, setCurrentServiceId] = useState(null);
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

  // Fetch all services
  const fetchServices = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getServices();
      setServices(response.data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch hotel services from backend.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setCurrentServiceId(null);
    setFormData(initialFormState);
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (service) => {
    setIsEditing(true);
    setCurrentServiceId(service._id || service.id);
    setFormData({
      name: service.name || '',
      description: service.description || '',
      price: service.price !== undefined ? service.price.toString() : '',
      image: service.image || '',
      category: service.category || 'Spa',
      duration: service.duration || '',
      amenities: Array.isArray(service.amenities) ? service.amenities.join(', ') : (service.amenities || ''),
      status: service.status || 'active',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Service name is required';
    if (!formData.description.trim()) errors.description = 'Description is required';
    
    if (!formData.price || isNaN(formData.price) || Number(formData.price) < 0) {
      errors.price = 'Valid positive price is required';
    }

    if (!formData.category) errors.category = 'Category is required';
    if (!formData.duration.trim()) errors.duration = 'Estimated duration is required';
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
      image: formData.image.trim(),
      category: formData.category,
      duration: formData.duration.trim(),
      amenities: formData.amenities
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      status: formData.status,
    };

    try {
      if (isEditing) {
        const res = await updateService(currentServiceId, payload);
        // Update local state without full reload
        setServices((prev) =>
          prev.map((s) => ((s._id || s.id) === currentServiceId ? res.data : s))
        );
        showNotification(`Service "${res.data.name}" updated successfully.`);
      } else {
        const res = await createService(payload);
        // Prepend new service to local state
        setServices((prev) => [res.data, ...prev]);
        showNotification(`Service "${res.data.name}" created successfully.`);
      }
      setIsModalOpen(false);
    } catch (err) {
      showNotification(err.message || 'Failed to save service.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Toggle Status (Active / Inactive)
  const handleToggleStatus = async (service) => {
    const sId = service._id || service.id;
    const nextStatus = service.status === 'active' ? 'inactive' : 'active';

    try {
      const res = await updateService(sId, { status: nextStatus });
      setServices((prev) =>
        prev.map((s) => ((s._id || s.id) === sId ? { ...s, status: nextStatus } : s))
      );
      showNotification(`Service marked as ${nextStatus}.`);
    } catch (err) {
      showNotification(err.message || 'Failed to update status.', 'error');
    }
  };

  // Delete Service Action
  const handleDeleteService = async () => {
    if (!deleteConfirmId) return;

    setIsDeleting(true);
    try {
      await deleteService(deleteConfirmId);
      setServices((prev) => prev.filter((s) => (s._id || s.id) !== deleteConfirmId));
      showNotification('Service deleted successfully.');
      setDeleteConfirmId(null);
    } catch (err) {
      showNotification(err.message || 'Failed to delete service.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered services
  const filteredServices = services.filter((service) => {
    const matchSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = categoryFilter === 'All' || service.category === categoryFilter;
    const matchStatus = statusFilter === 'All' || service.status === statusFilter;

    return matchSearch && matchCategory && matchStatus;
  });

  return (
    <AdminLayout activeTab="services">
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
            Experiences & Wellness
          </span>
          <h1 className="font-serif text-3xl font-light text-charcoal-900">
            Service Management
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchServices}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs uppercase tracking-wider font-bold text-charcoal-700 bg-white border border-charcoal-200 hover:bg-charcoal-50 transition-colors rounded shadow-sm cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 bg-charcoal-900 hover:bg-charcoal-800 text-white px-5 py-2.5 text-xs uppercase tracking-widest font-bold shadow-md rounded transition-colors cursor-pointer border border-charcoal-900"
          >
            <Plus className="w-4 h-4 text-gold-400" /> Add New Service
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
            placeholder="Search service name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-charcoal-50 border border-charcoal-200/80 pl-9 pr-4 py-2 text-xs text-charcoal-800 rounded focus:outline-none focus:border-gold-500"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-charcoal-50 border border-charcoal-200/80 px-3 py-2 text-xs text-charcoal-800 rounded focus:outline-none focus:border-gold-500 uppercase tracking-wider font-semibold cursor-pointer"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-charcoal-50 border border-charcoal-200/80 px-3 py-2 text-xs text-charcoal-800 rounded focus:outline-none focus:border-gold-500 uppercase tracking-wider font-semibold cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-charcoal-200/70 rounded-lg shadow-sm">
          <Loader2 className="w-10 h-10 text-gold-500 animate-spin mb-4" />
          <p className="text-xs uppercase tracking-wider font-bold text-charcoal-500">Loading Services...</p>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="text-center py-16 px-6 bg-white border border-red-200 rounded-lg shadow-sm">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="font-serif text-xl text-charcoal-900 mb-2">Failed to Load Services</h3>
          <p className="text-xs text-charcoal-500 mb-6">{error}</p>
          <button
            onClick={fetchServices}
            className="bg-charcoal-900 text-white px-5 py-2.5 text-xs uppercase tracking-wider font-bold rounded"
          >
            Retry
          </button>
        </div>
      )}

      {/* Services Table */}
      {!isLoading && !error && (
        <div className="bg-white border border-charcoal-200/70 rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-charcoal-50 border-b border-charcoal-200/70 text-charcoal-500 uppercase tracking-widest text-[10px] font-bold">
                <tr>
                  <th className="px-6 py-4">Service</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Rate</th>
                  <th className="px-4 py-4">Est. Duration</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-100">
                {filteredServices.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-charcoal-400">
                      No services match the criteria.
                    </td>
                  </tr>
                ) : (
                  filteredServices.map((service) => {
                    const sId = service._id || service.id;
                    const isActive = service.status === 'active';

                    return (
                      <tr key={sId} className="hover:bg-charcoal-50/60 transition-colors">
                        {/* Service Info */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {service.image ? (
                              <img
                                src={service.image}
                                alt={service.name}
                                className="w-14 h-14 object-cover rounded border border-charcoal-200 shrink-0"
                              />
                            ) : (
                              <div className="w-14 h-14 bg-charcoal-100 rounded flex items-center justify-center text-charcoal-400 shrink-0">
                                <ImageIcon className="w-6 h-6" />
                              </div>
                            )}
                            <div className="min-w-0 max-w-xs">
                              <h4 className="font-semibold text-charcoal-900 text-sm truncate">{service.name}</h4>
                              <p className="text-[11px] text-charcoal-400 truncate">{service.description}</p>
                              <span className="text-[9px] text-charcoal-400 font-mono">ID: {sId}</span>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="px-4 py-4">
                          <span className="bg-blue-50 text-blue-700 border border-blue-200/50 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider">
                            {service.category}
                          </span>
                        </td>

                        {/* Price */}
                        <td className="px-4 py-4 font-serif font-bold text-sm text-charcoal-900">
                          ₹{service.price}
                        </td>

                        {/* Duration */}
                        <td className="px-4 py-4 text-charcoal-600 font-medium">
                          {service.duration || 'Standard'}
                        </td>

                        {/* Status Toggle */}
                        <td className="px-4 py-4">
                          <button
                            onClick={() => handleToggleStatus(service)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                            }`}
                            title="Click to toggle status"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                            <span>{service.status}</span>
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => handleOpenEditModal(service)}
                              className="p-1.5 text-charcoal-600 hover:text-gold-600 hover:bg-gold-50 border border-charcoal-200 rounded transition-colors cursor-pointer"
                              title="Edit Service"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(sId)}
                              className="p-1.5 text-charcoal-600 hover:text-rose-600 hover:bg-rose-50 border border-charcoal-200 rounded transition-colors cursor-pointer"
                              title="Delete Service"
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
            <span>Showing {filteredServices.length} of {services.length} total services</span>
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
                  {isEditing ? 'Update Experience' : 'New Experience'}
                </span>
                <h3 className="font-serif text-2xl font-light text-charcoal-900">
                  {isEditing ? 'Edit Hotel Service' : 'Add Hotel Service'}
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
              {/* Service Name */}
              <div className="flex flex-col space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                  Service Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="E.g., Aurelia La Mer Thermal Spa"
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
                  placeholder="Detailed description of the hotel experience..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={`bg-charcoal-50 border px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500 ${
                    formErrors.description ? 'border-red-400' : 'border-charcoal-200'
                  }`}
                />
                {formErrors.description && <span className="text-[10px] text-red-500">{formErrors.description}</span>}
              </div>

              {/* Price, Category, Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Price */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                    Rate (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder="180"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className={`bg-charcoal-50 border px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500 ${
                      formErrors.price ? 'border-red-400' : 'border-charcoal-200'
                    }`}
                  />
                  {formErrors.price && <span className="text-[10px] text-red-500">{formErrors.price}</span>}
                </div>

                {/* Category */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="bg-charcoal-50 border border-charcoal-200 px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500 cursor-pointer font-semibold uppercase tracking-wider"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                {/* Duration */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                    Est. Duration <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="E.g., 90 Minutes / Tasting Menu"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className={`bg-charcoal-50 border px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500 ${
                      formErrors.duration ? 'border-red-400' : 'border-charcoal-200'
                    }`}
                  />
                  {formErrors.duration && <span className="text-[10px] text-red-500">{formErrors.duration}</span>}
                </div>
              </div>

              {/* Status & Image */}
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

                {/* Image URL */}
                <div className="flex flex-col space-y-1 sm:col-span-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                    Image URL
                  </label>
                  <input
                    type="text"
                    placeholder="https://images.unsplash.com/..."
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="bg-charcoal-50 border border-charcoal-200 px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500 font-mono"
                  />
                </div>
              </div>

              {/* Inclusions / Amenities */}
              <div className="flex flex-col space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                  Service Inclusions (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Steam Chamber, Thermal Baths, Organic Oils, Sommelier Selection"
                  value={formData.amenities}
                  onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
                  className="bg-charcoal-50 border border-charcoal-200 px-3 py-2 text-xs rounded text-charcoal-900 focus:outline-none focus:border-gold-500"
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
                  className="px-6 py-2.5 text-xs uppercase tracking-widest font-bold text-white bg-charcoal-900 hover:bg-charcoal-800 rounded shadow transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50 border border-charcoal-900"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>{isEditing ? 'Save Changes' : 'Create Service'}</span>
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
            <h3 className="font-serif text-xl text-charcoal-900 mb-2">Delete Service?</h3>
            <p className="text-xs text-charcoal-500 mb-6 leading-relaxed">
              Are you sure you want to delete this service from the database? This action cannot be undone.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-5 py-2.5 text-xs uppercase tracking-wider font-bold text-charcoal-700 bg-charcoal-100 hover:bg-charcoal-200 rounded transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteService}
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
