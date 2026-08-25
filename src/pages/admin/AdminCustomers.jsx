import React, { useState, useEffect } from 'react';
import { 
  Users, Search, RefreshCw, AlertCircle, 
  Loader2, Mail, Phone, Calendar, BookmarkCheck, 
  Sparkles, ShieldCheck 
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import { getCustomersAdmin } from '../../services/authService';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const fetchCustomers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getCustomersAdmin();
      setCustomers(response.data || []);
    } catch (err) {
      setError(err.message || 'Unable to retrieve customer registry from database.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const totalBookings = customers.reduce((sum, c) => sum + (c.bookingCount || 0), 0);
  const totalAppointments = customers.reduce((sum, c) => sum + (c.appointmentCount || 0), 0);

  const filteredCustomers = customers.filter((c) => {
    const name = c.name || '';
    const email = c.email || '';
    const phone = c.phone || '';
    const role = c.role || 'user';

    const matchesSearch = 
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      phone.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === 'All' || role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <AdminLayout activeTab="customers">
      <div className="space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-charcoal-200/80">
          <div>
            <span className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold text-gold-600 block mb-1">
              Guest Directory
            </span>
            <h1 className="font-serif text-2xl md:text-3xl font-bold text-charcoal-900">
              Customer Registry
            </h1>
            <p className="text-xs text-charcoal-500 mt-1">
              Registered members, reservation histories, and concierge appointment engagement.
            </p>
          </div>
          <button
            onClick={fetchCustomers}
            className="inline-flex items-center gap-2 bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white px-4 py-2.5 text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer rounded"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh Registry
          </button>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white border border-charcoal-200/70 p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider font-bold text-charcoal-400">Total Registered Members</span>
              <div className="w-9 h-9 rounded bg-gold-50 border border-gold-200/50 flex items-center justify-center text-gold-600">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-serif font-bold text-charcoal-900 mb-1">{customers.length}</div>
            <p className="text-xs text-charcoal-500">Verified accounts in MongoDB</p>
          </div>

          <div className="bg-white border border-charcoal-200/70 p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider font-bold text-charcoal-400">Total Room Reservations</span>
              <div className="w-9 h-9 rounded bg-emerald-50 border border-emerald-200/50 flex items-center justify-center text-emerald-600">
                <BookmarkCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-serif font-bold text-charcoal-900 mb-1">{totalBookings}</div>
            <p className="text-xs text-charcoal-500">Across all guest profiles</p>
          </div>

          <div className="bg-white border border-charcoal-200/70 p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider font-bold text-charcoal-400">Total Spa & Dining Services</span>
              <div className="w-9 h-9 rounded bg-blue-50 border border-blue-200/50 flex items-center justify-center text-blue-600">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-serif font-bold text-charcoal-900 mb-1">{totalAppointments}</div>
            <p className="text-xs text-charcoal-500">Scheduled wellness experiences</p>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-white border border-charcoal-200/60 rounded-lg p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by customer name, email, or telephone..."
              className="w-full pl-9 pr-4 py-2 bg-charcoal-50 border border-charcoal-200 rounded text-xs focus:outline-none focus:border-gold-500 text-charcoal-800"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            {['All', 'user', 'admin'].map((role) => (
              <button
                key={role}
                onClick={() => setRoleFilter(role)}
                className={`px-3 py-1.5 text-[11px] uppercase tracking-wider font-bold rounded transition-colors cursor-pointer ${
                  roleFilter === role
                    ? 'bg-charcoal-900 text-gold-300'
                    : 'bg-charcoal-100 text-charcoal-600 hover:bg-charcoal-200'
                }`}
              >
                {role === 'All' ? 'All Roles' : role === 'admin' ? 'Admins / Owners' : 'Guests / Users'}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white border border-charcoal-200/50 rounded-lg p-16 text-center shadow-sm">
            <Loader2 className="w-8 h-8 text-gold-500 animate-spin mx-auto mb-3" />
            <p className="text-xs text-charcoal-400 uppercase tracking-widest font-bold">
              Fetching guest registry from database...
            </p>
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="bg-white border border-red-200 rounded-lg p-8 text-center shadow-sm">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <h3 className="font-serif text-lg font-bold text-charcoal-900 mb-1">Failed to Load Customers</h3>
            <p className="text-xs text-charcoal-500 mb-4">{error}</p>
            <button
              onClick={fetchCustomers}
              className="bg-charcoal-900 text-white px-4 py-2 text-xs uppercase tracking-widest font-bold rounded"
            >
              Retry
            </button>
          </div>
        )}

        {/* Customers Table */}
        {!isLoading && !error && (
          <div className="bg-white border border-charcoal-200/70 rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-charcoal-900 text-gold-200 uppercase tracking-widest text-[10px] font-bold">
                  <tr>
                    <th className="px-6 py-4">Guest Name</th>
                    <th className="px-4 py-4">Email Address</th>
                    <th className="px-4 py-4">Phone</th>
                    <th className="px-4 py-4">Registered Date</th>
                    <th className="px-4 py-4">Role</th>
                    <th className="px-4 py-4 text-center">Room Bookings</th>
                    <th className="px-6 py-4 text-center">Appointments</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-100 text-charcoal-700">
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-12 text-charcoal-400">
                        No customer accounts found matching criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredCustomers.map((c) => {
                      const regDate = new Date(c.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      });

                      return (
                        <tr key={c._id} className="hover:bg-charcoal-50/70 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-sand-100 border border-gold-200 flex items-center justify-center font-serif font-bold text-gold-800 text-xs shrink-0">
                                {c.name ? c.name.charAt(0).toUpperCase() : 'G'}
                              </div>
                              <div>
                                <h4 className="font-bold text-charcoal-900 text-sm">{c.name}</h4>
                                <span className="text-[9px] text-charcoal-400 font-mono">ID: {c._id}</span>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-4 font-mono text-xs text-charcoal-800">
                            {c.email}
                          </td>

                          <td className="px-4 py-4 text-charcoal-600">
                            {c.phone && c.phone !== 'N/A' ? (
                              <span className="flex items-center gap-1">
                                <Phone className="w-3 h-3 text-gold-500" />
                                {c.phone}
                              </span>
                            ) : (
                              <span className="text-charcoal-400 italic text-[11px]">Not provided</span>
                            )}
                          </td>

                          <td className="px-4 py-4 text-charcoal-600">
                            {regDate}
                          </td>

                          <td className="px-4 py-4">
                            <span className={`inline-block text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                              c.role === 'admin' 
                                ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                                : 'bg-gold-50 text-gold-800 border border-gold-200/60'
                            }`}>
                              {c.role === 'admin' ? 'Owner / Admin' : 'Member'}
                            </span>
                          </td>

                          <td className="px-4 py-4 text-center">
                            <span className={`inline-flex items-center justify-center min-w-7 px-2 py-1 rounded text-xs font-bold ${
                              c.bookingCount > 0 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                : 'bg-charcoal-100 text-charcoal-500'
                            }`}>
                              {c.bookingCount || 0}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-center">
                            <span className={`inline-flex items-center justify-center min-w-7 px-2 py-1 rounded text-xs font-bold ${
                              c.appointmentCount > 0 
                                ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                                : 'bg-charcoal-100 text-charcoal-500'
                            }`}>
                              {c.appointmentCount || 0}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="bg-charcoal-50 px-6 py-3 border-t border-charcoal-200/70 text-xs text-charcoal-500 flex justify-between items-center">
              <span>Showing {filteredCustomers.length} of {customers.length} total members</span>
              <div className="flex items-center gap-1.5 text-[10px] text-charcoal-400">
                <ShieldCheck className="w-3.5 h-3.5 text-gold-500" />
                <span>Encrypted Registry • Passwords Never Displayed</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
