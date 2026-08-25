import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, Shield, LayoutDashboard, Calendar, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, authenticated, isAdmin, logout } = useAuth();

  const isHomePage = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on page change
  useEffect(() => {
    setIsOpen(false);
    setUserDropdown(false);
  }, [location]);

  const handleNavClick = (sectionId) => {
    setIsOpen(false);
    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: sectionId } });
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleLogout = async () => {
    setUserDropdown(false);
    await logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  // Determine navbar appearance
  const isLightText = isHomePage && !isScrolled;

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        isScrolled || !isHomePage
          ? 'bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8E2D9] py-4 shadow-[0_2px_15px_rgba(0,0,0,0.03)]'
          : 'bg-gradient-to-b from-black/60 via-black/20 to-transparent py-6 text-white'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        
        {/* Left: Hotel Brand Wordmark */}
        <Link to="/" className="flex flex-col items-start select-none group">
          <span
            className={`font-serif text-xl md:text-2xl font-light tracking-[0.25em] transition-colors duration-300 ${
              isLightText
                ? 'text-white group-hover:text-gold-300'
                : 'text-charcoal-900 group-hover:text-gold-600'
            }`}
          >
            AURELIA
          </span>
          <span
            className={`text-[8px] tracking-[0.45em] font-sans uppercase -mt-0.5 font-medium transition-colors ${
              isLightText ? 'text-gold-300/90' : 'text-gold-600'
            }`}
          >
            GRAND HOTEL & SPA
          </span>
        </Link>

        {/* Center: Desktop Navigation Links */}
        <div className="hidden lg:flex items-center space-x-9">
          <Link
            to="/"
            className={`font-sans text-[11px] uppercase tracking-[0.2em] font-medium link-editorial transition-colors duration-300 ${
              isActive('/')
                ? isLightText ? 'text-gold-300' : 'text-gold-600 font-semibold'
                : isLightText ? 'text-white/90 hover:text-white' : 'text-charcoal-700 hover:text-charcoal-950'
            }`}
          >
            Home
          </Link>

          <Link
            to="/rooms"
            className={`font-sans text-[11px] uppercase tracking-[0.2em] font-medium link-editorial transition-colors duration-300 ${
              isActive('/rooms')
                ? isLightText ? 'text-gold-300' : 'text-gold-600 font-semibold'
                : isLightText ? 'text-white/90 hover:text-white' : 'text-charcoal-700 hover:text-charcoal-950'
            }`}
          >
            Suites & Rooms
          </Link>

          <Link
            to="/appointments"
            className={`font-sans text-[11px] uppercase tracking-[0.2em] font-medium link-editorial transition-colors duration-300 ${
              isActive('/appointments')
                ? isLightText ? 'text-gold-300' : 'text-gold-600 font-semibold'
                : isLightText ? 'text-white/90 hover:text-white' : 'text-charcoal-700 hover:text-charcoal-950'
            }`}
          >
            Experiences
          </Link>

          <button
            onClick={() => handleNavClick('dining-section')}
            className={`font-sans text-[11px] uppercase tracking-[0.2em] font-medium link-editorial transition-colors duration-300 cursor-pointer ${
              isLightText ? 'text-white/90 hover:text-white' : 'text-charcoal-700 hover:text-charcoal-950'
            }`}
          >
            Dining
          </button>

          <button
            onClick={() => handleNavClick('spa-section')}
            className={`font-sans text-[11px] uppercase tracking-[0.2em] font-medium link-editorial transition-colors duration-300 cursor-pointer ${
              isLightText ? 'text-white/90 hover:text-white' : 'text-charcoal-700 hover:text-charcoal-950'
            }`}
          >
            Wellness & Spa
          </button>

          <button
            onClick={() => handleNavClick('about-section')}
            className={`font-sans text-[11px] uppercase tracking-[0.2em] font-medium link-editorial transition-colors duration-300 cursor-pointer ${
              isLightText ? 'text-white/90 hover:text-white' : 'text-charcoal-700 hover:text-charcoal-950'
            }`}
          >
            About
          </button>
        </div>

        {/* Right: Actions & User Portal */}
        <div className="hidden lg:flex items-center space-x-6">
          {/* Reserve Stay Primary Button */}
          <Link
            to="/booking"
            className={`font-sans text-[11px] uppercase tracking-[0.2em] font-bold py-2.5 px-6 border transition-all duration-300 ${
              isLightText
                ? 'bg-white/10 hover:bg-white text-white hover:text-charcoal-900 border-white/40 hover:border-white backdrop-blur-sm'
                : 'bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white border-charcoal-900 hover:border-gold-500'
            }`}
          >
            Reserve Stay
          </Link>

          {/* User Account / Profile */}
          {authenticated ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdown(!userDropdown)}
                className={`flex items-center space-x-2 text-[11px] font-sans uppercase tracking-widest font-semibold p-1.5 rounded transition-colors cursor-pointer ${
                  isLightText ? 'text-white/90 hover:text-white' : 'text-charcoal-800 hover:text-gold-600'
                }`}
              >
                <div className="w-7 h-7 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-xs font-bold font-serif text-gold-500">
                  {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'A'}
                </div>
                <span className="max-w-[100px] truncate">{currentUser?.name?.split(' ')[0]}</span>
              </button>

              {userDropdown && (
                <div className="absolute right-0 mt-3 w-56 bg-white border border-[#E8E2D9] rounded-md shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-2 border-b border-charcoal-100">
                    <p className="text-[10px] uppercase font-bold text-gold-600 tracking-wider">
                      {isAdmin ? 'Hotel Management' : 'Member Sanctuary'}
                    </p>
                    <p className="text-xs font-semibold text-charcoal-900 truncate">{currentUser?.name}</p>
                    <p className="text-[10px] text-charcoal-400 truncate">{currentUser?.email}</p>
                  </div>

                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setUserDropdown(false)}
                      className="flex items-center space-x-2.5 px-4 py-2.5 text-xs text-charcoal-700 hover:bg-gold-50 hover:text-gold-700 transition-colors"
                    >
                      <Shield className="w-3.5 h-3.5 text-gold-500" />
                      <span>Admin Portal</span>
                    </Link>
                  )}

                  <Link
                    to="/dashboard"
                    onClick={() => setUserDropdown(false)}
                    className="flex items-center space-x-2.5 px-4 py-2.5 text-xs text-charcoal-700 hover:bg-gold-50 hover:text-gold-700 transition-colors"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-gold-500" />
                    <span>My Dashboard & Bookings</span>
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-2.5 px-4 py-2.5 text-xs text-red-600 hover:bg-red-50 transition-colors border-t border-charcoal-100 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className={`font-sans text-[11px] uppercase tracking-[0.2em] font-medium link-editorial transition-colors ${
                isLightText ? 'text-white/90 hover:text-white' : 'text-charcoal-700 hover:text-charcoal-950'
              }`}
            >
              Member Sign In
            </Link>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="lg:hidden flex items-center space-x-3">
          <Link
            to="/booking"
            className={`text-[9px] uppercase tracking-widest font-bold py-1.5 px-3 border transition-colors ${
              isLightText
                ? 'bg-white/10 text-white border-white/40'
                : 'bg-charcoal-900 text-white border-charcoal-900'
            }`}
          >
            Reserve
          </Link>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`p-2 rounded focus:outline-none transition-colors ${
              isLightText ? 'text-white' : 'text-charcoal-900'
            }`}
            aria-label="Toggle navigation menu"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="lg:hidden fixed inset-x-0 top-full bg-[#FAF8F5] border-b border-[#E8E2D9] shadow-2xl py-6 px-8 animate-in slide-in-from-top duration-300 text-charcoal-900">
          <div className="flex flex-col space-y-4">
            <Link
              to="/"
              className={`font-serif text-lg font-light tracking-wide transition-colors ${
                isActive('/') ? 'text-gold-600 font-medium' : 'text-charcoal-800'
              }`}
            >
              Home
            </Link>
            <Link
              to="/rooms"
              className={`font-serif text-lg font-light tracking-wide transition-colors ${
                isActive('/rooms') ? 'text-gold-600 font-medium' : 'text-charcoal-800'
              }`}
            >
              Suites & Rooms
            </Link>
            <Link
              to="/appointments"
              className={`font-serif text-lg font-light tracking-wide transition-colors ${
                isActive('/appointments') ? 'text-gold-600 font-medium' : 'text-charcoal-800'
              }`}
            >
              Experiences & Spa
            </Link>
            <button
              onClick={() => handleNavClick('dining-section')}
              className="text-left font-serif text-lg font-light tracking-wide text-charcoal-800"
            >
              Dining
            </button>
            <button
              onClick={() => handleNavClick('spa-section')}
              className="text-left font-serif text-lg font-light tracking-wide text-charcoal-800"
            >
              Wellness Sanctuary
            </button>
            <button
              onClick={() => handleNavClick('about-section')}
              className="text-left font-serif text-lg font-light tracking-wide text-charcoal-800"
            >
              About Aurelia
            </button>

            <div className="pt-4 border-t border-[#E8E2D9] space-y-3">
              {authenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    className="block font-sans text-xs uppercase tracking-widest font-bold text-charcoal-900 py-2"
                  >
                    My Dashboard & Reservations
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="block font-sans text-xs uppercase tracking-widest font-bold text-gold-600 py-1"
                    >
                      Admin Portal
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="text-left text-xs uppercase tracking-widest font-bold text-red-600 py-1 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex gap-4 pt-2">
                  <Link
                    to="/login"
                    className="flex-1 text-center py-2.5 text-xs uppercase tracking-widest font-bold border border-charcoal-800 text-charcoal-900"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="flex-1 text-center py-2.5 text-xs uppercase tracking-widest font-bold bg-charcoal-900 text-white"
                  >
                    Join
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
