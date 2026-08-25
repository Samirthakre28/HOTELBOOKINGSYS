import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BedDouble, Sparkles, Plus, CheckCircle, 
  XCircle, ArrowUpRight, DollarSign, Layers, Loader2, RefreshCw 
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import { getRooms } from '../../services/roomService';
import { getServices } from '../../services/serviceService';

export default function AdminDashboard() {
  const [rooms, setRooms] = useState([]);
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [roomsRes, servicesRes] = await Promise.all([
        getRooms(),
        getServices(),
      ]);
      setRooms(roomsRes.data || []);
      setServices(servicesRes.data || []);
    } catch (err) {
      console.error('Error fetching admin overview data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const availableRoomsCount = rooms.filter((r) => r.status === 'available').length;
  const unavailableRoomsCount = rooms.filter((r) => r.status === 'unavailable').length;
  const activeServicesCount = services.filter((s) => s.status === 'active').length;
  const inactiveServicesCount = services.filter((s) => s.status === 'inactive').length;

  const avgPrice = rooms.length > 0
    ? Math.round(rooms.reduce((acc, r) => acc + (Number(r.price) || 0), 0) / rooms.length)
    : 0;

  return (
    <AdminLayout activeTab="overview">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-[10px] tracking-[0.25em] font-sans uppercase font-bold text-gold-600 block mb-1">
            System Overview
          </span>
          <h1 className="font-serif text-3xl font-light text-charcoal-900">
            Property Management Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs uppercase tracking-wider font-bold text-charcoal-700 bg-white border border-charcoal-200 hover:bg-charcoal-50 transition-colors rounded shadow-sm cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <Link
            to="/admin/rooms"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs uppercase tracking-wider font-bold text-charcoal-900 bg-gold-500 hover:bg-gold-600 transition-colors rounded shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Room
          </Link>
          <Link
            to="/admin/services"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs uppercase tracking-wider font-bold text-white bg-charcoal-900 hover:bg-charcoal-800 transition-colors rounded shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Service
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white border border-charcoal-200/60 rounded-lg shadow-sm">
          <Loader2 className="w-10 h-10 text-gold-500 animate-spin mb-4" />
          <h3 className="font-serif text-lg text-charcoal-800">Loading Management Data...</h3>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Rooms */}
            <div className="bg-white border border-charcoal-200/70 p-6 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs uppercase tracking-wider font-bold text-charcoal-400">Total Residences</span>
                <div className="w-9 h-9 rounded bg-gold-50 border border-gold-200/50 flex items-center justify-center text-gold-600">
                  <BedDouble className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-serif font-bold text-charcoal-900 mb-2">{rooms.length}</div>
              <div className="flex items-center gap-3 text-xs text-charcoal-500">
                <span className="text-emerald-600 font-semibold">{availableRoomsCount} Available</span>
                <span>•</span>
                <span className="text-amber-600 font-semibold">{unavailableRoomsCount} Unavailable</span>
              </div>
            </div>

            {/* Average Room Rate */}
            <div className="bg-white border border-charcoal-200/70 p-6 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs uppercase tracking-wider font-bold text-charcoal-400">Avg. Nightly Rate</span>
                <div className="w-9 h-9 rounded bg-emerald-50 border border-emerald-200/50 flex items-center justify-center text-emerald-600">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-serif font-bold text-charcoal-900 mb-2">₹{avgPrice}</div>
              <p className="text-xs text-charcoal-500">Based on {rooms.length} active listings</p>
            </div>

            {/* Total Services */}
            <div className="bg-white border border-charcoal-200/70 p-6 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs uppercase tracking-wider font-bold text-charcoal-400">Hotel Services</span>
                <div className="w-9 h-9 rounded bg-blue-50 border border-blue-200/50 flex items-center justify-center text-blue-600">
                  <Sparkles className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-serif font-bold text-charcoal-900 mb-2">{services.length}</div>
              <div className="flex items-center gap-3 text-xs text-charcoal-500">
                <span className="text-emerald-600 font-semibold">{activeServicesCount} Active</span>
                <span>•</span>
                <span className="text-rose-600 font-semibold">{inactiveServicesCount} Inactive</span>
              </div>
            </div>

            {/* Service Categories */}
            <div className="bg-white border border-charcoal-200/70 p-6 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs uppercase tracking-wider font-bold text-charcoal-400">Categories</span>
                <div className="w-9 h-9 rounded bg-purple-50 border border-purple-200/50 flex items-center justify-center text-purple-600">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-serif font-bold text-charcoal-900 mb-2">
                {new Set(services.map((s) => s.category)).size}
              </div>
              <p className="text-xs text-charcoal-500">Spa, Dining, Events, Transport</p>
            </div>
          </div>

          {/* 2-Column Overview Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Rooms Quick View */}
            <div className="bg-white border border-charcoal-200/70 rounded-lg p-6 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-charcoal-100">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-charcoal-900">Suites & Residences</h3>
                  <p className="text-xs text-charcoal-400">Latest rooms in catalog</p>
                </div>
                <Link
                  to="/admin/rooms"
                  className="text-xs uppercase tracking-wider font-bold text-gold-600 hover:text-gold-500 inline-flex items-center gap-1"
                >
                  Manage All <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="divide-y divide-charcoal-100 flex-grow">
                {rooms.slice(0, 4).map((room) => {
                  const rId = room._id || room.id;
                  const rImg = (room.images && room.images.length > 0) ? room.images[0] : '';
                  return (
                    <div key={rId} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        {rImg && (
                          <img
                            src={rImg}
                            alt={room.name}
                            className="w-12 h-12 rounded object-cover border border-charcoal-200 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold text-charcoal-900 truncate">{room.name}</h4>
                          <span className="text-xs text-charcoal-400 font-sans">
                            {room.roomType || room.type} • Up to {room.capacity} Guests
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-serif font-bold text-sm text-charcoal-900 block">₹{room.price}</span>
                        <span
                          className={`inline-block text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                            room.status === 'available'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {room.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Services Quick View */}
            <div className="bg-white border border-charcoal-200/70 rounded-lg p-6 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-charcoal-100">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-charcoal-900">Hotel Services & Amenities</h3>
                  <p className="text-xs text-charcoal-400">Latest active experiences</p>
                </div>
                <Link
                  to="/admin/services"
                  className="text-xs uppercase tracking-wider font-bold text-gold-600 hover:text-gold-500 inline-flex items-center gap-1"
                >
                  Manage All <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="divide-y divide-charcoal-100 flex-grow">
                {services.slice(0, 4).map((service) => {
                  const sId = service._id || service.id;
                  return (
                    <div key={sId} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        {service.image && (
                          <img
                            src={service.image}
                            alt={service.name}
                            className="w-12 h-12 rounded object-cover border border-charcoal-200 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold text-charcoal-900 truncate">{service.name}</h4>
                          <span className="text-xs text-charcoal-400 font-sans">
                            {service.category} • {service.duration || 'Standard'}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-serif font-bold text-sm text-charcoal-900 block">From ₹{service.price}</span>
                        <span
                          className={`inline-block text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                            service.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {service.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
