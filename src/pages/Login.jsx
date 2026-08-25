import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, authenticated, isAdmin } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already logged in, redirect
  useEffect(() => {
    if (authenticated) {
      if (isAdmin) {
        navigate('/admin', { replace: true });
      } else {
        const from = location.state?.from?.pathname || '/dashboard';
        navigate(from, { replace: true });
      }
    }
  }, [authenticated, isAdmin, navigate, location]);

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
      tempErrors.email = 'Email address is required';
    } else if (!emailRegex.test(formData.email.trim())) {
      tempErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      tempErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters';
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
        const user = await login({
          email: formData.email.trim(),
          password: formData.password,
        });

        // Redirect based on role
        if (user.role === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          const from = location.state?.from?.pathname || '/dashboard';
          navigate(from, { replace: true });
        }
      } catch (err) {
        setApiError(err.message || 'Invalid credentials. Please verify your email and password.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-screen pt-[73px] bg-[#FAF8F5] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white border border-[#E8E2D9] rounded-lg p-8 md:p-12 shadow-sm relative overflow-hidden">
        {/* Top Gold Accent Line */}
        <div className="h-1 bg-gold-500 absolute top-0 left-0 w-full" />

        <div className="text-center mb-8">
          <span className="text-[9px] tracking-[0.4em] font-sans uppercase font-bold text-gold-600 block mb-2">
            Private Member Registry
          </span>
          <h2 className="font-serif text-3xl font-light text-charcoal-900 mb-1">
            Welcome Back
          </h2>
          <p className="text-xs text-charcoal-500 font-light">
            Sign in to access your residences, vouchers, and bespoke itineraries.
          </p>
        </div>

        {/* Error Alert */}
        {apiError && (
          <div className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded text-xs text-red-700 flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{apiError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div className="flex flex-col space-y-1.5">
            <label className="text-[9px] tracking-widest font-sans uppercase font-bold text-charcoal-500 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-gold-500" /> Email Address
            </label>
            <input 
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="e.g. guest@aurelia.com"
              className={`bg-sand-50 border px-4 py-3 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-900 ${
                errors.email ? 'border-red-400' : 'border-[#E8E2D9]'
              }`}
            />
            {errors.email && <span className="text-[10px] text-red-500">{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="flex flex-col space-y-1.5">
            <label className="text-[9px] tracking-widest font-sans uppercase font-bold text-charcoal-500 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-gold-500" /> Security Password
            </label>
            <input 
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="••••••••"
              className={`bg-sand-50 border px-4 py-3 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-900 ${
                errors.password ? 'border-red-400' : 'border-[#E8E2D9]'
              }`}
            />
            {errors.password && <span className="text-[10px] text-red-500">{errors.password}</span>}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white font-sans text-xs uppercase tracking-widest font-bold py-4 transition-all duration-300 border border-charcoal-900 hover:border-gold-500 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-gold-500" />
                <span>Authenticating Member...</span>
              </>
            ) : (
              <>
                <span>Sign In to Sanctuary</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Register CTA */}
        <div className="text-center mt-8 pt-6 border-t border-[#E8E2D9] text-xs text-charcoal-500">
          <span>Not yet a member? </span>
          <Link to="/register" className="text-gold-600 font-bold hover:text-gold-500 hover:underline transition-all">
            Join the Private Registry &rarr;
          </Link>
        </div>

        <div className="mt-6 flex justify-center items-center gap-1.5 text-[10px] text-charcoal-400">
          <ShieldCheck className="w-3.5 h-3.5 text-gold-500" />
          <span>256-Bit SSL Encrypted Connection</span>
        </div>
      </div>
    </div>
  );
}
