import React, { useState, useEffect } from 'react';
import { 
  Calendar, Search, Filter, RefreshCw, 
  Clock, Users, CheckCircle2, XCircle, 
  AlertCircle, Loader2, Edit3, Sparkles 
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import { getAdminAppointments, updateAppointmentStatusAdmin } from '../../services/appointmentService';

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Status Modal
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [targetStatus, setTargetStatus] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState(null);

  const fetchAppointments = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getAdminAppointments();
      setAppointments(response.data || []);
    } catch (err) {
      setError(err.message || 'Unable to retrieve customer appointments.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const openStatusModal = (appointment) => {
    setSelectedAppointment(appointment);
    if (appointment.appointmentStatus === 'pending') {
      setTargetStatus('confirmed');
    } else if (appointment.appointmentStatus === 'confirmed') {
      setTargetStatus('completed');
    } else {
      setTargetStatus(appointment.appointmentStatus);
    }
    setActionError(null);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedAppointment || !targetStatus) return;

    setIsUpdating(true);
    setActionError(null);
    try {
      await updateAppointmentStatusAdmin(selectedAppointment._id, targetStatus);
      setSelectedAppointment(null);
      fetchAppointments();
    } catch (err) {
      setActionError(err.message || 'Failed to update appointment status');
    } finally {
      setIsUpdating(false);
    }
  };

  // Filter & Search Logic
  const filteredAppointments = appointments.filter((a) => {
    const customerName = a.user?.name || '';
    const customerEmail = a.user?.email || '';
    const serviceName = a.service?.name || '';
    const appointmentId = a._id || '';

    const matchesSearch = 
      customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointmentId.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'All' || a.appointmentStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded">Confirmed</span>;
      case 'pending':
        return <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded">Pending</span>;
      case 'cancelled':
        return <span className="bg-red-50 text-red-700 border border-red-200 text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded">Cancelled</span>;
      case 'completed':
        return <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded">Completed</span>;
      default:
        return <span className="bg-charcoal-100 text-charcoal-800 text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded">{status}</span>;
    }
  };

  const getAllowedTransitions = (currentStatus) => {
    switch (currentStatus) {
      case 'pending':
        return ['confirmed', 'cancelled'];
      case 'confirmed':
        return ['completed', 'cancelled'];
      default:
        return [];
    }
  };

  return (
    <AdminLayout activeTab="appointments">
      <div className="space-y-8">
        {/* Header Title Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-charcoal-200/80">
          <div>
            <span className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold text-gold-600 block mb-1">
              Concierge Service Schedule
            </span>
            <h1 className="font-serif text-2xl md:text-3xl font-bold text-charcoal-900">
              Customer Appointments
            </h1>
            <p className="text-xs text-charcoal-500 mt-1">
              Manage, confirm, and update customer appointments for spa, wellness, and gastronomy experiences.
            </p>
          </div>
          <button
            onClick={fetchAppointments}
            className="inline-flex items-center gap-2 bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white px-4 py-2.5 text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer rounded"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh List
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-white border border-charcoal-200/60 rounded-lg p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by customer, service, or ID..."
              className="w-full pl-9 pr-4 py-2 bg-charcoal-50 border border-charcoal-200 rounded text-xs focus:outline-none focus:border-gold-500 text-charcoal-800"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
            <Filter className="w-4 h-4 text-charcoal-400 shrink-0" />
            {['All', 'pending', 'confirmed', 'completed', 'cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-[11px] uppercase tracking-wider font-bold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-charcoal-900 text-gold-300'
                    : 'bg-charcoal-100 text-charcoal-600 hover:bg-charcoal-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white border border-charcoal-200/50 rounded-lg p-16 text-center shadow-sm">
            <Loader2 className="w-8 h-8 text-gold-500 animate-spin mx-auto mb-3" />
            <p className="text-xs text-charcoal-400 uppercase tracking-widest font-bold">
              Fetching appointments from MongoDB...
            </p>
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="bg-white border border-red-200 rounded-lg p-8 text-center shadow-sm">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <h3 className="font-serif text-lg font-bold text-charcoal-900 mb-1">Failed to Load Appointments</h3>
            <p className="text-xs text-charcoal-500 mb-4">{error}</p>
            <button
              onClick={fetchAppointments}
              className="bg-charcoal-900 text-white px-4 py-2 text-xs uppercase tracking-widest font-bold"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && filteredAppointments.length === 0 && (
          <div className="bg-white border border-charcoal-200/50 rounded-lg p-16 text-center shadow-sm">
            <Calendar className="w-12 h-12 text-gold-300 mx-auto mb-3" />
            <h3 className="font-serif text-lg font-bold text-charcoal-800 mb-1">No Appointments Found</h3>
            <p className="text-xs text-charcoal-400 max-w-sm mx-auto">
              {appointments.length === 0 
                ? 'No customer appointments exist yet in the database.' 
                : 'No appointments match your current search and filter criteria.'}
            </p>
          </div>
        )}

        {/* Appointments Table */}
        {!isLoading && !error && filteredAppointments.length > 0 && (
          <div className="bg-white border border-charcoal-200/60 rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-charcoal-900 text-gold-200 uppercase tracking-wider font-sans text-[10px]">
                    <th className="py-3.5 px-4 font-semibold">Appointment ID</th>
                    <th className="py-3.5 px-4 font-semibold">Customer</th>
                    <th className="py-3.5 px-4 font-semibold">Service</th>
                    <th className="py-3.5 px-4 font-semibold">Scheduled Date & Time</th>
                    <th className="py-3.5 px-4 font-semibold">Guests</th>
                    <th className="py-3.5 px-4 font-semibold">Total Amount</th>
                    <th className="py-3.5 px-4 font-semibold">Status</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-100 text-charcoal-700">
                  {filteredAppointments.map((a) => {
                    const service = a.service || {};
                    const user = a.user || {};
                    const appDate = new Date(a.date);
                    const canEditStatus = getAllowedTransitions(a.appointmentStatus).length > 0;

                    return (
                      <tr key={a._id} className="hover:bg-charcoal-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-charcoal-900">
                          #{a._id.slice(-6).toUpperCase()}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-charcoal-900">{user.name || 'Guest'}</p>
                          <p className="text-[11px] text-charcoal-400">{user.email || 'N/A'}</p>
                          {user.phone && <p className="text-[10px] text-charcoal-400">{user.phone}</p>}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-charcoal-900">{service.name || 'Service'}</p>
                          <span className="text-[10px] uppercase tracking-wider text-gold-600 font-bold">
                            {service.category || 'Spa'} • {service.duration || '60m'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-charcoal-900">
                            {appDate.toLocaleDateString()}
                          </p>
                          <span className="text-[10px] text-charcoal-500 font-mono font-semibold">
                            {a.time} hrs
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-medium">
                          {a.guests}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-serif font-bold text-charcoal-950 text-sm block">
                            ₹{a.totalAmount}
                          </span>
                          <span className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded inline-block mt-0.5 ${
                            a.paymentStatus === 'paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {a.paymentStatus}
                          </span>
                          {a.razorpayPaymentId && (
                            <span className="block font-mono text-[9px] text-charcoal-400 truncate max-w-[110px] mt-0.5" title={a.razorpayPaymentId}>
                              ID: {a.razorpayPaymentId}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          {getStatusBadge(a.appointmentStatus)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {canEditStatus ? (
                              <button
                                onClick={() => openStatusModal(a)}
                                className="inline-flex items-center gap-1 bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white px-2.5 py-1.5 rounded text-[10px] uppercase font-bold tracking-wider transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" /> Update
                              </button>
                            ) : (
                              <span className="text-[10px] text-charcoal-400 font-semibold italic">Locked</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Status Transition Modal */}
        {selectedAppointment && (
          <div className="fixed inset-0 z-50 bg-charcoal-900/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-lg border border-charcoal-200 max-w-md w-full p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-charcoal-100">
                <h3 className="font-serif text-lg font-bold text-charcoal-900">
                  Update Appointment #{selectedAppointment._id.slice(-6).toUpperCase()}
                </h3>
                <button
                  onClick={() => setSelectedAppointment(null)}
                  className="text-charcoal-400 hover:text-charcoal-700 cursor-pointer font-bold text-base"
                >
                  ✕
                </button>
              </div>

              {actionError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                  {actionError}
                </div>
              )}

              <div className="text-xs text-charcoal-600 space-y-1.5 bg-charcoal-50 p-3.5 rounded border border-charcoal-200/40">
                <p><strong>Customer:</strong> {selectedAppointment.user?.name} ({selectedAppointment.user?.email})</p>
                <p><strong>Service:</strong> {selectedAppointment.service?.name}</p>
                <p><strong>Scheduled:</strong> {new Date(selectedAppointment.date).toLocaleDateString()} at {selectedAppointment.time}</p>
                <p><strong>Current Status:</strong> <span className="uppercase font-bold">{selectedAppointment.appointmentStatus}</span></p>
              </div>

              <form onSubmit={handleUpdateStatus} className="space-y-4">
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-charcoal-500">
                    Select New Status
                  </label>
                  <select
                    value={targetStatus}
                    onChange={(e) => setTargetStatus(e.target.value)}
                    className="w-full bg-charcoal-50 border border-charcoal-200 px-3 py-2 text-xs text-charcoal-900 uppercase font-bold focus:outline-none focus:border-gold-500"
                  >
                    {getAllowedTransitions(selectedAppointment.appointmentStatus).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-charcoal-100">
                  <button
                    type="button"
                    onClick={() => setSelectedAppointment(null)}
                    className="border border-charcoal-200 px-4 py-2 text-xs uppercase font-bold text-charcoal-700 hover:bg-charcoal-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="bg-gold-500 hover:bg-gold-600 text-charcoal-900 px-5 py-2 text-xs uppercase font-bold tracking-wider cursor-pointer disabled:opacity-50"
                  >
                    {isUpdating ? 'Saving...' : 'Apply Status Change'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
