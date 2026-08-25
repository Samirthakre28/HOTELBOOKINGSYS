import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, BedDouble, Sparkles, BookmarkCheck,
  Calendar, ShieldCheck, ExternalLink, Hotel, LogOut, Users, Star 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout({ children, activeTab = 'overview' }) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/owner/login');
  };

  const navItems = [
    { path: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
    { path: '/admin/rooms', label: 'Room Management', icon: BedDouble },
    { path: '/admin/services', label: 'Service Management', icon: Sparkles },
    { path: '/admin/bookings', label: 'Bookings', icon: BookmarkCheck },
    { path: '/admin/appointments', label: 'Appointments', icon: Calendar },
    { path: '/admin/customers', label: 'Customers', icon: Users },
    { path: '/admin/reviews', label: 'Reviews', icon: Star },
  ];


  return (
    <div className="min-h-screen bg-charcoal-50 flex flex-col">
      {/* Admin Top Header */}
      <header className="bg-charcoal-900 text-white border-b border-charcoal-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-18 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-md bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400">
              <Hotel className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif text-lg tracking-wider text-gold-200 font-semibold block leading-tight">
                Aurelia Grand
              </span>
              <span className="text-[9px] uppercase tracking-[0.25em] text-gold-400 font-sans font-bold block">
                Administration Portal
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <span className="hidden sm:inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded">
              <ShieldCheck className="w-3.5 h-3.5" /> {currentUser?.name || 'Administrator'}
            </span>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-charcoal-300 hover:text-gold-400 transition-colors uppercase tracking-wider font-semibold"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Public Site
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 transition-colors uppercase tracking-wider font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>

        {/* Navigation Bar Tabs */}
        <div className="bg-charcoal-950 border-t border-charcoal-800/80">
          <div className="max-w-7xl mx-auto px-6 md:px-12 flex space-x-1 sm:space-x-4 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.exact}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 px-4 py-3.5 text-xs uppercase tracking-widest font-bold border-b-2 transition-all whitespace-nowrap ${
                      isActive
                        ? 'border-gold-500 text-gold-400 bg-charcoal-900/60'
                        : 'border-transparent text-charcoal-400 hover:text-charcoal-200 hover:bg-charcoal-900/30'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 text-gold-500" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Admin Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 md:px-12 py-8">
        {children}
      </main>

      {/* Admin Footer */}
      <footer className="bg-white border-t border-charcoal-200/60 py-4 text-center text-xs text-charcoal-400">
        <p>© Aurelia Grand Management System • Rooms & Services CRUD Control</p>
      </footer>
    </div>
  );
}
