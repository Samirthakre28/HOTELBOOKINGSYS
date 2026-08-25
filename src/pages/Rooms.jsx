import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  SlidersHorizontal, Users, BedDouble, Maximize, Compass, 
  Search, Loader2, AlertCircle, RefreshCw, ArrowRight, Check, Sparkles 
} from 'lucide-react';
import { getRooms } from '../services/roomService';

export default function Rooms() {
  const location = useLocation();
  const searchState = location.state || {};

  // Data states
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter states
  const [selectedType, setSelectedType] = useState('All');
  const [selectedCapacity, setSelectedCapacity] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  // Fetch rooms from backend
  const fetchRoomData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getRooms();
      setRooms(response.data || []);
    } catch (err) {
      setError(err.message || 'Unable to retrieve suites catalog from records.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRoomData();
  }, []);

  // Pre-initialize filters from Home search state
  useEffect(() => {
    if (searchState.guests) {
      const gCount = parseInt(searchState.guests);
      if (gCount <= 2) {
        setSelectedCapacity('2');
      } else if (gCount === 3) {
        setSelectedCapacity('3');
      } else {
        setSelectedCapacity('4+');
      }
    }
  }, [searchState]);

  // Filter rooms logic
  const filteredRooms = rooms.filter((room) => {
    const rType = room.roomType || room.type;
    const typeMatch = selectedType === 'All' || rType === selectedType;
    
    let capacityMatch = true;
    if (selectedCapacity !== 'All') {
      if (selectedCapacity === '2') {
        capacityMatch = room.capacity === 2;
      } else if (selectedCapacity === '3') {
        capacityMatch = room.capacity === 3;
      } else if (selectedCapacity === '4+') {
        capacityMatch = room.capacity >= 4;
      }
    }

    return typeMatch && capacityMatch;
  });

  // Sort rooms logic
  const sortedRooms = [...filteredRooms].sort((a, b) => {
    if (sortBy === 'low-to-high') return a.price - b.price;
    if (sortBy === 'high-to-low') return b.price - a.price;
    return (a._id || a.id).toString().localeCompare((b._id || b.id).toString());
  });

  const categories = ['All', 'Deluxe', 'Executive', 'Presidential', 'Penthouse'];

  return (
    <div className="w-full bg-[#FAF8F5]">
      
      {/* Editorial Hero Banner */}
      <section className="relative h-[48vh] min-h-[360px] flex items-center justify-center bg-[#14120F] text-white">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=2400&q=80" 
            alt="Aurelia Grand Suites Collection" 
            className="w-full h-full object-cover brightness-[0.55]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FAF8F5] via-transparent to-black/40" />
        </div>

        <div className="relative z-10 text-center max-w-3xl px-6 pt-16">
          <span className="text-[10px] tracking-[0.45em] font-sans uppercase font-bold text-gold-300 block mb-3">
            Private Residences & Suites
          </span>
          <h1 className="font-serif text-4xl md:text-6xl font-light text-white tracking-tight mb-4">
            Sanctuaries of Stillness
          </h1>
          <p className="text-xs md:text-sm text-white/80 font-light leading-relaxed max-w-xl mx-auto">
            Each suite is an ode to French craftsmanship, offering panoramic Mediterranean horizons, private plunge terraces, and dedicated butler attention.
          </p>
        </div>
      </section>

      {/* Main Catalog Container */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        
        {/* Filter Navigation Bar */}
        <div className="bg-white border border-[#E8E2D9] rounded-lg p-6 mb-16 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedType(cat)}
                className={`text-[11px] uppercase tracking-[0.15em] font-bold px-4 py-2 rounded transition-all cursor-pointer ${
                  selectedType === cat
                    ? 'bg-charcoal-900 text-white'
                    : 'bg-sand-50 text-charcoal-600 hover:bg-sand-100 hover:text-charcoal-900'
                }`}
              >
                {cat === 'All' ? 'All Residences' : cat}
              </button>
            ))}
          </div>

          {/* Capacity & Sort Selectors */}
          <div className="flex items-center space-x-4 text-xs text-charcoal-600">
            <div className="flex items-center space-x-2">
              <span className="text-[10px] uppercase font-bold text-charcoal-400">Capacity:</span>
              <select
                value={selectedCapacity}
                onChange={(e) => setSelectedCapacity(e.target.value)}
                className="bg-sand-50 border border-[#E8E2D9] px-3 py-1.5 rounded text-xs font-medium text-charcoal-800 focus:outline-none cursor-pointer"
              >
                <option value="All">Any Size</option>
                <option value="2">2 Guests</option>
                <option value="3">3 Guests</option>
                <option value="4+">4+ Guests</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-[10px] uppercase font-bold text-charcoal-400">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-sand-50 border border-[#E8E2D9] px-3 py-1.5 rounded text-xs font-medium text-charcoal-800 focus:outline-none cursor-pointer"
              >
                <option value="featured">Curated</option>
                <option value="low-to-high">Price: Low to High</option>
                <option value="high-to-low">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 p-6 rounded-lg mb-12 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-red-700">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span className="text-xs">{error}</span>
            </div>
            <button 
              onClick={fetchRoomData}
              className="bg-red-700 text-white px-4 py-2 text-[10px] uppercase font-bold tracking-widest cursor-pointer hover:bg-red-800 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Spinner */}
        {isLoading ? (
          <div className="py-24 text-center">
            <Loader2 className="w-10 h-10 text-gold-500 animate-spin mx-auto mb-4" />
            <h3 className="font-serif text-xl text-charcoal-800 mb-1">Retrieving Catalog</h3>
            <p className="text-xs text-charcoal-400">Connecting to Aurelia sanctuary records...</p>
          </div>
        ) : sortedRooms.length === 0 ? (
          <div className="py-24 text-center bg-white border border-[#E8E2D9] rounded-lg p-12">
            <Sparkles className="w-8 h-8 text-gold-500 mx-auto mb-3" />
            <h3 className="font-serif text-2xl text-charcoal-900 mb-2">No Sanctuaries Found</h3>
            <p className="text-xs text-charcoal-500 max-w-sm mx-auto mb-6">
              No residences currently match your filter criteria. Please reset your filters to explore our full collection.
            </p>
            <button
              onClick={() => { setSelectedType('All'); setSelectedCapacity('All'); }}
              className="bg-charcoal-900 text-white px-6 py-3 text-xs uppercase font-bold tracking-widest hover:bg-gold-500 hover:text-charcoal-900 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* Editorial Rooms List */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {sortedRooms.map((room) => {
              const img = (room.images && room.images.length > 0)
                ? room.images[0]
                : 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80';

              return (
                <div 
                  key={room._id}
                  className="bg-white border border-[#E8E2D9] rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group"
                >
                  <div>
                    {/* Image Container */}
                    <div className="relative h-72 overflow-hidden img-luxury-container bg-charcoal-100">
                      <img 
                        src={img} 
                        alt={room.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-4 left-4 bg-charcoal-900/90 text-gold-300 text-[9px] uppercase tracking-widest font-bold px-3 py-1 rounded backdrop-blur-xs">
                        {room.roomType || 'Suite'} Residence
                      </div>
                      <div className="absolute bottom-4 right-4 bg-white/95 text-charcoal-900 text-xs font-serif font-bold px-3.5 py-1.5 rounded shadow">
                        ₹{room.price} <span className="text-[9px] font-sans font-normal text-charcoal-500">/ Night</span>
                      </div>
                    </div>

                    {/* Room Story */}
                    <div className="p-8 space-y-3">
                      <div className="flex items-center justify-between text-[11px] text-charcoal-400 font-mono">
                        <span>Max {room.capacity} Guests</span>
                        <span>Panoramic Sea Horizon</span>
                      </div>

                      <h3 className="font-serif text-2xl font-normal text-charcoal-900 group-hover:text-gold-600 transition-colors">
                        {room.name}
                      </h3>

                      <p className="text-xs text-charcoal-600 font-light line-clamp-3 leading-relaxed">
                        {room.description}
                      </p>

                      {/* Amenities Pills */}
                      {room.amenities && room.amenities.length > 0 && (
                        <div className="pt-2 flex flex-wrap gap-1.5">
                          {room.amenities.slice(0, 3).map((amenity, idx) => (
                            <span 
                              key={idx} 
                              className="text-[10px] bg-sand-100 text-charcoal-700 px-2 py-0.5 rounded"
                            >
                              {amenity}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="p-8 pt-0 grid grid-cols-2 gap-3">
                    <Link
                      to={`/rooms/${room._id}`}
                      className="text-center py-3 text-xs uppercase tracking-widest font-bold border border-charcoal-200 text-charcoal-800 hover:border-charcoal-900 hover:text-charcoal-900 transition-colors"
                    >
                      View Details
                    </Link>
                    <Link
                      to="/booking"
                      state={{ roomId: room._id, checkIn: searchState.checkIn, checkOut: searchState.checkOut, guests: searchState.guests }}
                      className="text-center py-3 text-xs uppercase tracking-widest font-bold bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white transition-colors"
                    >
                      Reserve Stay
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
