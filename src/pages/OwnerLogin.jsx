import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, Loader2, AlertCircle, ArrowRight, Hotel, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function OwnerLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { ownerLogin, authenticated, isAdmin } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already logged in as admin, redirect to /admin
  useEffect(() => {
    if (authenticated) {
      if (isAdmin) {
        navigate('/admin', { replace: true });
      } else {
        // Logged in as regular user, redirect to user dashboard
        navigate('/dashboard', { replace: true });
      }
    }
  }, [authenticated, isAdmin, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
    if (apiError) {
      setApiError(null);
    }
  };

  const validateForm = () => {
    const tempErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.email.trim()) {
      tempErrors.email = 'Owner email address is required';
    } else if (!emailRegex.test(formData.email.trim())) {
      tempErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      tempErrors.password = 'Security password is required';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);

    if (validateForm()) {
      setIsSubmitting(true);
      try {
        const user = await ownerLogin({
          email: formData.email.trim(),
          password: formData.password,
        });

        if (user && user.role === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          setApiError('Access denied: Owner privileges required.');
        }
      } catch (err) {
        setApiError(err.message || 'Authentication failed. Please verify your administrator credentials.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#14120F] flex flex-col justify-center items-center p-6 relative overflow-hidden text-white">
      {/* Background Architectural Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2400&q=80"
          alt="Aurelia Grand Administration"
          className="w-full h-full object-cover brightness-[0.25] filter contrast-125"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14120F] via-transparent to-black/80" />
      </div>

      <div className="relative z-10 max-w-md w-full bg-[#1C1914]/95 border border-charcoal-700/80 rounded-lg p-8 md:p-12 shadow-2xl backdrop-blur-md">
        {/* Top Gold Accent Line */}
        <div className="h-1 bg-gold-500 absolute top-0 left-0 w-full rounded-t-lg" />

        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400 mx-auto mb-4">
            <KeyRound className="w-5 h-5" />
          </div>
          <span className="text-[9px] tracking-[0.45em] font-sans uppercase font-bold text-gold-400 block mb-1">
            Executive Portal
          </span>
          <h1 className="font-serif text-3xl font-light text-white tracking-wide mb-2">
            Owner & Director Access
          </h1>
          <p className="text-xs text-charcoal-400 font-light max-w-xs mx-auto">
            Authorized management console for Aurelia Grand Hotel & Spa estate operations.
          </p>
        </div>

        {/* Error Alert */}
        {apiError && (
          <div className="mb-6 p-3.5 bg-red-950/80 border border-red-800/80 rounded text-xs text-red-200 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{apiError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div className="flex flex-col space-y-1.5">
            <label className="text-[9px] tracking-widest font-sans uppercase font-bold text-charcoal-400 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-gold-500" /> Administrator Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="e.g. admin@aurelia.com"
              className={`bg-[#14120F] border px-4 py-3 text-xs text-white placeholder-charcoal-500 focus:outline-none focus:border-gold-500 transition-colors ${
                errors.email ? 'border-red-500' : 'border-charcoal-700/80'
              }`}
            />
            {errors.email && <span className="text-[10px] text-red-400">{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="flex flex-col space-y-1.5">
            <label className="text-[9px] tracking-widest font-sans uppercase font-bold text-charcoal-400 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-gold-500" /> Master Key / Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="••••••••"
              className={`bg-[#14120F] border px-4 py-3 text-xs text-white placeholder-charcoal-500 focus:outline-none focus:border-gold-500 transition-colors ${
                errors.password ? 'border-red-500' : 'border-charcoal-700/80'
              }`}
            />
            {errors.password && <span className="text-[10px] text-red-400">{errors.password}</span>}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gold-500 hover:bg-gold-400 text-charcoal-950 font-sans text-xs uppercase tracking-widest font-bold py-4 transition-all duration-300 shadow-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-4"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-charcoal-950" />
                <span>Verifying Credentials...</span>
              </>
            ) : (
              <>
                <span>Sign In to Owner Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Security Discretion Footer */}
        <div className="mt-8 pt-6 border-t border-charcoal-800 text-center space-y-3">
          <div className="flex items-center justify-center gap-2 text-[10px] text-charcoal-400">
            <ShieldCheck className="w-3.5 h-3.5 text-gold-500" />
            <span>256-Bit Encrypted Owner Gateway</span>
          </div>
          <Link
            to="/"
            className="text-[11px] text-charcoal-400 hover:text-gold-400 transition-colors inline-block font-sans"
          >
            &larr; Return to Public Sanctuary
          </Link>
        </div>
      </div>
    </div>
  );
}
