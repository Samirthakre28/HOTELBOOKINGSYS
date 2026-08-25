import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  User, Calendar, Clock, Compass, ShieldAlert, LogOut, 
  MapPin, CheckCircle, AlertCircle, ShoppingBag, PlusCircle, 
  LayoutDashboard, BookmarkCheck, Loader2, Eye, XCircle, RefreshCw, Sparkles 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMyBookings, cancelBooking } from '../services/bookingService';
import { getMyAppointments, cancelAppointment } from '../services/appointmentService';

export default function UserDashboard({ initialTab = 'overview' }) {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  
  // Bookings Data states
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [bookingsError, setBookingsError] = useState(null);

  // Appointments Data states
  const [appointments, setAppointments] = useState([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [appointmentsError, setAppointmentsError] = useState(null);

  // Fetch real user bookings from MongoDB
  const fetchBookings = async () => {
    setLoadingBookings(true);
    setBookingsError(null);
    try {
      const response = await getMyBookings();
      setBookings(response.data || []);
    } catch (err) {
      setBookingsError(err.message || 'Unable to retrieve your bookings.');
    } finally {
      setLoadingBookings(false);
    }
  };

  // Fetch real user appointments from MongoDB
  const fetchAppointments = async () => {
    setLoadingAppointments(true);
    setAppointmentsError(null);
    try {
      const response = await getMyAppointments();
      setAppointments(response.data || []);
    } catch (err) {
      setAppointmentsError(err.message || 'Unable to retrieve your appointments.');
    } finally {
      setLoadingAppointments(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchAppointments();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleCancelBooking = async (id, ref) => {
    const confirmCancel = window.confirm(`Are you sure you want to cancel booking #${ref}?`);
    if (confirmCancel) {
      try {
        await cancelBooking(id);
        fetchBookings();
      } catch (err) {
        alert(err.message || 'Failed to cancel booking');
      }
    }
  };

  const handleCancelAppointment = async (id, ref) => {
    const confirmCancel = window.confirm(`Are you sure you want to cancel appointment #${ref}?`);
    if (confirmCancel) {
      try {
        await cancelAppointment(id);
        fetchAppointments();
      } catch (err) {
        alert(err.message || 'Failed to cancel appointment');
      }
    }
  };

  // Status statistics
  const activeBookingsCount = bookings.filter((b) => b.bookingStatus === 'pending' || b.bookingStatus === 'confirmed').length;
  const activeAppointmentsCount = appointments.filter((a) => a.appointmentStatus === 'pending' || a.appointmentStatus === 'confirmed').length;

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

  return (
    <div className="min-h-screen pt-[73px] bg-charcoal-50 pb-20">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-10">
        
        {/* User Greeting Bar */}
        {currentUser && (
          <div className="bg-white border border-charcoal-200/50 rounded-lg p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-full bg-gold-100 border border-gold-300/40 flex items-center justify-center text-charcoal-900 font-serif text-2xl font-semibold shadow-inner">
                {currentUser.name ? currentUser.name.split(' ').map((n) => n[0]).join('') : 'U'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif text-xl md:text-2xl font-bold text-charcoal-900">{currentUser.name}</h1>
                  <span className="bg-gold-500 text-charcoal-900 font-sans text-[9px] uppercase tracking-widest font-bold px-2 py-0.5 rounded capitalize">
                    {currentUser.role} Member
                  </span>
                </div>
                <p className="text-xs text-charcoal-400 mt-0.5">
                  Email: {currentUser.email} • ID: #{currentUser._id?.slice(-6).toUpperCase()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link 
                to="/rooms"
                className="bg-gold-500 hover:bg-gold-600 text-charcoal-900 font-sans text-xs uppercase tracking-widest font-bold px-5 py-3 shadow transition-colors flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" /> Book Suite
              </Link>
              <Link 
                to="/appointments"
                className="bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white font-sans text-xs uppercase tracking-widest font-bold px-5 py-3 shadow transition-colors flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" /> Book Spa
              </Link>
              <button 
                onClick={handleLogout}
                className="border border-charcoal-200 hover:border-charcoal-800 text-charcoal-700 px-5 py-3 text-xs uppercase tracking-widest font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Dashboard Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 items-start">
          
          {/* Left Navigation Sidebar */}
          <div className="lg:col-span-1 bg-white border border-charcoal-200/50 rounded-lg shadow-sm overflow-hidden">
            <div className="p-6 border-b border-charcoal-100 bg-charcoal-50/50">
              <span className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-400 block mb-1">Navigation</span>
              <h4 className="font-serif text-base text-charcoal-950 font-bold">Guest Controls</h4>
            </div>
            <nav className="flex flex-col">
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex items-center space-x-3 px-6 py-4 text-xs uppercase tracking-widest font-bold text-left border-l-2 cursor-pointer transition-all ${
                  activeTab === 'overview'
                    ? 'border-gold-500 bg-gold-50/30 text-gold-700'
                    : 'border-transparent text-charcoal-600 hover:bg-charcoal-50'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>Overview</span>
              </button>

              <button
                onClick={() => setActiveTab('bookings')}
                className={`flex items-center space-x-3 px-6 py-4 text-xs uppercase tracking-widest font-bold text-left border-l-2 cursor-pointer transition-all ${
                  activeTab === 'bookings'
                    ? 'border-gold-500 bg-gold-50/30 text-gold-700'
                    : 'border-transparent text-charcoal-600 hover:bg-charcoal-50'
                }`}
              >
                <BookmarkCheck className="w-4 h-4 shrink-0" />
                <span>My Bookings ({bookings.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('appointments')}
                className={`flex items-center space-x-3 px-6 py-4 text-xs uppercase tracking-widest font-bold text-left border-l-2 cursor-pointer transition-all ${
                  activeTab === 'appointments'
                    ? 'border-gold-500 bg-gold-50/30 text-gold-700'
                    : 'border-transparent text-charcoal-600 hover:bg-charcoal-50'
                }`}
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span>My Appointments ({appointments.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center space-x-3 px-6 py-4 text-xs uppercase tracking-widest font-bold text-left border-l-2 cursor-pointer transition-all ${
                  activeTab === 'profile'
                    ? 'border-gold-500 bg-gold-50/30 text-gold-700'
                    : 'border-transparent text-charcoal-600 hover:bg-charcoal-50'
                }`}
              >
                <User className="w-4 h-4 shrink-0" />
                <span>Profile & Preferences</span>
              </button>
            </nav>
          </div>

          {/* Right Main Content Panel */}
          <div className="lg:col-span-3">
            
            {/* TAB CONTENT: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* 3 Overview Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="bg-white border border-charcoal-200/50 p-6 rounded-lg shadow-sm">
                    <span className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-400 block mb-1">Active Bookings</span>
                    <h3 className="font-serif text-3xl font-bold text-charcoal-900">{activeBookingsCount}</h3>
                    <p className="text-[10px] text-emerald-600 mt-2 font-semibold tracking-wide uppercase">Confirmed Residences</p>
                  </div>

                  <div className="bg-white border border-charcoal-200/50 p-6 rounded-lg shadow-sm">
                    <span className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-400 block mb-1">Active Appointments</span>
                    <h3 className="font-serif text-3xl font-bold text-charcoal-900">{activeAppointmentsCount}</h3>
                    <p className="text-[10px] text-gold-600 mt-2 font-semibold tracking-wide uppercase">Spa & Gastronomy</p>
                  </div>

                  <div className="bg-white border border-charcoal-200/50 p-6 rounded-lg shadow-sm">
                    <span className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-400 block mb-1">Membership Tier</span>
                    <h3 className="font-serif text-3xl font-bold text-charcoal-900 capitalize">{currentUser?.role || 'Guest'}</h3>
                    <p className="text-[10px] text-gold-600 mt-2 font-semibold tracking-wide uppercase">Verified Member Account</p>
                  </div>
                </div>

                {/* Quick Info Alerts */}
                <div className="bg-gold-50 border border-gold-200/40 p-5 rounded-lg text-xs text-gold-800 leading-relaxed flex gap-3">
                  <CheckCircle className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold uppercase tracking-wider block mb-1">Aurelia Grand Sanctuary Access</span>
                    <span>All bookings and service appointments are secured in MongoDB with real-time slot checking and instant status notifications.</span>
                  </div>
                </div>

                {/* Recent Bookings preview */}
                <div className="bg-white border border-charcoal-200/50 rounded-lg p-6 md:p-8 shadow-sm">
                  <div className="flex items-center justify-between mb-6 pb-2 border-b border-charcoal-100">
                    <h3 className="font-serif text-lg font-semibold text-charcoal-900">
                      Recent Sanctuary Bookings
                    </h3>
                    <button 
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs text-gold-600 hover:text-gold-500 font-bold uppercase tracking-wider cursor-pointer"
                    >
                      View All &rarr;
                    </button>
                  </div>

                  {loadingBookings ? (
                    <div className="py-8 text-center">
                      <Loader2 className="w-6 h-6 animate-spin text-gold-500 mx-auto mb-2" />
                      <p className="text-xs text-charcoal-400">Loading bookings from database...</p>
                    </div>
                  ) : bookings.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-xs text-charcoal-400 mb-4">You have no recent room bookings.</p>
                      <Link to="/rooms" className="bg-gold-500 text-charcoal-900 px-4 py-2 text-xs uppercase tracking-widest font-bold inline-block">
                        Explore Suites
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {bookings.slice(0, 2).map((b) => (
                        <div key={b._id} className="p-4 bg-charcoal-50 rounded border border-charcoal-200/40 flex items-center justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-mono text-xs font-bold text-charcoal-500">#{b._id.slice(-6).toUpperCase()}</span>
                              {getStatusBadge(b.bookingStatus)}
                            </div>
                            <h4 className="font-serif font-bold text-charcoal-900 text-sm">{b.room?.name || 'Sanctuary Suite'}</h4>
                            <p className="text-xs text-charcoal-500">
                              {new Date(b.checkIn).toLocaleDateString()} – {new Date(b.checkOut).toLocaleDateString()} • {b.guests} Guests
                            </p>
                          </div>
                          <Link 
                            to={`/bookings/${b._id}`}
                            className="bg-charcoal-900 text-white hover:bg-gold-500 hover:text-charcoal-900 px-3 py-1.5 text-[11px] uppercase tracking-wider font-bold transition-colors"
                          >
                            Details
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Appointments preview */}
                <div className="bg-white border border-charcoal-200/50 rounded-lg p-6 md:p-8 shadow-sm">
                  <div className="flex items-center justify-between mb-6 pb-2 border-b border-charcoal-100">
                    <h3 className="font-serif text-lg font-semibold text-charcoal-900">
                      Recent Service Appointments
                    </h3>
                    <button 
                      onClick={() => setActiveTab('appointments')}
                      className="text-xs text-gold-600 hover:text-gold-500 font-bold uppercase tracking-wider cursor-pointer"
                    >
                      View All &rarr;
                    </button>
                  </div>

                  {loadingAppointments ? (
                    <div className="py-8 text-center">
                      <Loader2 className="w-6 h-6 animate-spin text-gold-500 mx-auto mb-2" />
                      <p className="text-xs text-charcoal-400">Loading appointments from database...</p>
                    </div>
                  ) : appointments.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-xs text-charcoal-400 mb-4">You have no upcoming service appointments.</p>
                      <Link to="/appointments" className="bg-gold-500 text-charcoal-900 px-4 py-2 text-xs uppercase tracking-widest font-bold inline-block">
                        Reserve Spa Experience
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {appointments.slice(0, 2).map((a) => (
                        <div key={a._id} className="p-4 bg-charcoal-50 rounded border border-charcoal-200/40 flex items-center justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-mono text-xs font-bold text-charcoal-500">#{a._id.slice(-6).toUpperCase()}</span>
                              {getStatusBadge(a.appointmentStatus)}
                            </div>
                            <h4 className="font-serif font-bold text-charcoal-900 text-sm">{a.service?.name || 'Hotel Experience'}</h4>
                            <p className="text-xs text-charcoal-500">
                              {new Date(a.date).toLocaleDateString()} at {a.time} • {a.guests} Guests
                            </p>
                          </div>
                          <Link 
                            to={`/appointments/${a._id}`}
                            className="bg-charcoal-900 text-white hover:bg-gold-500 hover:text-charcoal-900 px-3 py-1.5 text-[11px] uppercase tracking-wider font-bold transition-colors"
                          >
                            Details
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: BOOKINGS */}
            {activeTab === 'bookings' && (
              <div className="bg-white border border-charcoal-200/50 rounded-lg p-6 md:p-8 shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-2 border-b border-charcoal-100">
                  <h3 className="font-serif text-lg font-semibold text-charcoal-900">
                    My Sanctuary Bookings
                  </h3>
                  <button 
                    onClick={fetchBookings}
                    className="inline-flex items-center gap-1 text-xs text-gold-600 hover:text-gold-500 font-bold uppercase tracking-wider cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh
                  </button>
                </div>

                {loadingBookings && (
                  <div className="text-center py-16">
                    <Loader2 className="w-8 h-8 text-gold-500 animate-spin mx-auto mb-3" />
                    <p className="text-xs text-charcoal-400">Loading bookings from database...</p>
                  </div>
                )}

                {!loadingBookings && bookingsError && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded text-xs text-red-700 flex items-center justify-between">
                    <span>{bookingsError}</span>
                    <button onClick={fetchBookings} className="font-bold underline">Retry</button>
                  </div>
                )}

                {!loadingBookings && !bookingsError && bookings.length === 0 && (
                  <div className="text-center py-16">
                    <ShoppingBag className="w-12 h-12 text-gold-300 mx-auto mb-4" />
                    <h4 className="font-serif text-lg font-medium text-charcoal-800 mb-1">No Active Bookings</h4>
                    <p className="text-xs text-charcoal-400 max-w-xs mx-auto mb-6">You haven't scheduled any suite bookings yet.</p>
                    <Link to="/rooms" className="bg-gold-500 text-charcoal-900 px-6 py-3 text-xs uppercase tracking-widest font-bold">
                      Explore Suites
                    </Link>
                  </div>
                )}

                {!loadingBookings && !bookingsError && bookings.length > 0 && (
                  <div className="space-y-6">
                    {bookings.map((b) => {
                      const room = b.room || {};
                      const roomImg = (room.images && room.images.length > 0) ? room.images[0] : 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80';
                      const canCancel = b.bookingStatus === 'pending' || b.bookingStatus === 'confirmed';

                      return (
                        <div key={b._id} className="border border-charcoal-200/80 rounded-lg p-5 flex flex-col md:flex-row justify-between gap-6 items-start md:items-center hover:shadow-md transition-shadow bg-white">
                          <div className="flex gap-4 items-start">
                            <img src={roomImg} alt={room.name || 'Room'} className="w-20 h-20 rounded object-cover shrink-0 border border-charcoal-200" />
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-charcoal-500">#{b._id.slice(-8).toUpperCase()}</span>
                                {getStatusBadge(b.bookingStatus)}
                              </div>
                              <h4 className="font-serif font-bold text-charcoal-900 text-base">{room.name || 'Sanctuary Suite'}</h4>
                              <div className="flex flex-wrap gap-x-4 text-xs text-charcoal-500">
                                <span>Check-In: <strong>{new Date(b.checkIn).toLocaleDateString()}</strong></span>
                                <span>Check-Out: <strong>{new Date(b.checkOut).toLocaleDateString()}</strong></span>
                                <span>Guests: <strong>{b.guests}</strong></span>
                              </div>
                            </div>
                          </div>

                          <div className="text-left md:text-right shrink-0 space-y-3 w-full md:w-auto flex md:flex-col justify-between items-center md:items-end">
                            <div>
                              <span className="text-[10px] text-charcoal-400 block">Total Amount</span>
                              <span className="font-serif font-bold text-gold-600 text-lg">₹{b.totalAmount}</span>
                            </div>
                            
                            <div className="flex items-center gap-3">
                              <Link
                                to={`/bookings/${b._id}`}
                                className="inline-flex items-center gap-1 text-xs text-charcoal-800 hover:text-gold-600 font-bold uppercase tracking-wider transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" /> Details
                              </Link>

                              {canCancel && (
                                <button
                                  onClick={() => handleCancelBooking(b._id, b._id.slice(-6).toUpperCase())}
                                  className="text-[11px] text-red-500 hover:text-red-700 font-sans uppercase tracking-wider font-bold cursor-pointer transition-colors"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: APPOINTMENTS */}
            {activeTab === 'appointments' && (
              <div className="bg-white border border-charcoal-200/50 rounded-lg p-6 md:p-8 shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-2 border-b border-charcoal-100">
                  <h3 className="font-serif text-lg font-semibold text-charcoal-900">
                    My Service Appointments
                  </h3>
                  <button 
                    onClick={fetchAppointments}
                    className="inline-flex items-center gap-1 text-xs text-gold-600 hover:text-gold-500 font-bold uppercase tracking-wider cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh
                  </button>
                </div>

                {loadingAppointments && (
                  <div className="text-center py-16">
                    <Loader2 className="w-8 h-8 text-gold-500 animate-spin mx-auto mb-3" />
                    <p className="text-xs text-charcoal-400">Loading appointments from database...</p>
                  </div>
                )}

                {!loadingAppointments && appointmentsError && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded text-xs text-red-700 flex items-center justify-between">
                    <span>{appointmentsError}</span>
                    <button onClick={fetchAppointments} className="font-bold underline">Retry</button>
                  </div>
                )}

                {!loadingAppointments && !appointmentsError && appointments.length === 0 && (
                  <div className="text-center py-16">
                    <Calendar className="w-12 h-12 text-gold-300 mx-auto mb-4" />
                    <h4 className="font-serif text-lg font-medium text-charcoal-800 mb-1">No Appointments Scheduled</h4>
                    <p className="text-xs text-charcoal-400 max-w-xs mx-auto mb-6">Reserve slots at our spa, wellness, or restaurant facilities.</p>
                    <Link to="/appointments" className="bg-gold-500 text-charcoal-900 px-6 py-3 text-xs uppercase tracking-widest font-bold">
                      View Service Catalog
                    </Link>
                  </div>
                )}

                {!loadingAppointments && !appointmentsError && appointments.length > 0 && (
                  <div className="space-y-6">
                    {appointments.map((app) => {
                      const service = app.service || {};
                      const serviceImg = service.image || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80';
                      const canCancel = app.appointmentStatus === 'pending' || app.appointmentStatus === 'confirmed';

                      return (
                        <div key={app._id} className="border border-charcoal-200/80 rounded-lg p-5 flex flex-col md:flex-row justify-between gap-6 items-start md:items-center hover:shadow-md transition-shadow bg-white">
                          <div className="flex gap-4 items-start">
                            <img src={serviceImg} alt={service.name || 'Service'} className="w-20 h-20 rounded object-cover shrink-0 border border-charcoal-200" />
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-charcoal-500">#{app._id.slice(-8).toUpperCase()}</span>
                                {getStatusBadge(app.appointmentStatus)}
                              </div>
                              <h4 className="font-serif font-bold text-charcoal-900 text-base">{service.name || 'Hotel Experience'}</h4>
                              <div className="flex flex-wrap gap-x-4 text-xs text-charcoal-500">
                                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-gold-500" /> {new Date(app.date).toLocaleDateString()}</span>
                                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-gold-500" /> {app.time} hrs</span>
                                <span>Guests: <strong>{app.guests}</strong></span>
                              </div>
                            </div>
                          </div>

                          <div className="text-left md:text-right shrink-0 space-y-3 w-full md:w-auto flex md:flex-col justify-between items-center md:items-end">
                            <div>
                              <span className="text-[10px] text-charcoal-400 block">Total Amount</span>
                              <span className="font-serif font-bold text-gold-600 text-lg">₹{app.totalAmount}</span>
                            </div>

                            <div className="flex items-center gap-3">
                              <Link
                                to={`/appointments/${app._id}`}
                                className="inline-flex items-center gap-1 text-xs text-charcoal-800 hover:text-gold-600 font-bold uppercase tracking-wider transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" /> Details
                              </Link>

                              {canCancel && (
                                <button
                                  onClick={() => handleCancelAppointment(app._id, app._id.slice(-6).toUpperCase())}
                                  className="text-[11px] text-red-500 hover:text-red-700 font-sans uppercase tracking-wider font-bold cursor-pointer transition-colors"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: PROFILE */}
            {activeTab === 'profile' && currentUser && (
              <div className="bg-white border border-charcoal-200/50 rounded-lg p-6 md:p-8 shadow-sm space-y-6">
                <h3 className="font-serif text-lg font-semibold text-charcoal-900 pb-2 border-b border-charcoal-100">
                  Guest Profile Details
                </h3>

                <form onSubmit={(e) => { e.preventDefault(); alert("Profile preferences saved."); }} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500">Full Name</label>
                      <input 
                        type="text" 
                        defaultValue={currentUser.name} 
                        className="bg-charcoal-50 border border-charcoal-200/80 px-4 py-2.5 text-xs text-charcoal-850 focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500">Email Address</label>
                      <input 
                        type="email" 
                        defaultValue={currentUser.email} 
                        disabled
                        className="bg-charcoal-100 border border-charcoal-200/80 px-4 py-2.5 text-xs text-charcoal-500 cursor-not-allowed focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500">Phone Connection</label>
                      <input 
                        type="text" 
                        defaultValue={currentUser.phone || '+33 6 12 34 56 78'} 
                        className="bg-charcoal-50 border border-charcoal-200/80 px-4 py-2.5 text-xs text-charcoal-850 focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500">Account Role</label>
                      <input 
                        type="text" 
                        defaultValue={`${currentUser.role?.toUpperCase()} ACCOUNT`} 
                        disabled
                        className="bg-charcoal-100 border border-charcoal-200/80 px-4 py-2.5 text-xs text-charcoal-500 cursor-not-allowed focus:outline-none font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] tracking-widest font-sans uppercase font-bold text-charcoal-500">Default Room Preferences / Bedding</label>
                    <textarea 
                      rows="3" 
                      defaultValue="High-floor ocean view rooms, goose-feather pillows, firm king mattress, green tea amenities."
                      className="bg-charcoal-50 border border-charcoal-200/80 px-4 py-3 text-xs text-charcoal-850 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white font-sans text-xs uppercase tracking-widest font-bold py-3.5 px-6 transition-all duration-300 border border-charcoal-900 hover:border-gold-500 cursor-pointer shadow-md"
                  >
                    Save Preferences
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
