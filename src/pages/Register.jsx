import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, User, Phone, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { register, authenticated, isAdmin } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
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
        navigate('/dashboard', { replace: true });
      }
    }
  }, [authenticated, isAdmin, navigate]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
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

    if (!formData.name.trim()) {
      tempErrors.name = 'Full name is required';
    }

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

    if (formData.password !== formData.confirmPassword) {
      tempErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.agreeTerms) {
      tempErrors.agreeTerms = 'You must agree to the sanctuary privacy terms';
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
        await register({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          password: formData.password,
        });

        navigate('/dashboard', { replace: true });
      } catch (err) {
        setApiError(err.message || 'Registration failed. Please verify your information.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-screen pt-[73px] bg-[#FAF8F5] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white border border-[#E8E2D9] rounded-lg p-8 md:p-12 shadow-sm relative overflow-hidden my-8">
        {/* Top Gold Accent Line */}
        <div className="h-1 bg-gold-500 absolute top-0 left-0 w-full" />

        <div className="text-center mb-8">
          <span className="text-[9px] tracking-[0.4em] font-sans uppercase font-bold text-gold-600 block mb-2">
            Aurelia Private Registry
          </span>
          <h2 className="font-serif text-3xl font-light text-charcoal-900 mb-1">
            Create Profile
          </h2>
          <p className="text-xs text-charcoal-500 font-light">
            Enjoy curated perks, priority clifftop bookings, and seamless billing.
          </p>
        </div>

        {/* Error Alert */}
        {apiError && (
          <div className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded text-xs text-red-700 flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{apiError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div className="flex flex-col space-y-1">
            <label className="text-[9px] tracking-widest font-sans uppercase font-bold text-charcoal-500 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-gold-500" /> Full Name
            </label>
            <input 
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g. Lady Genevieve de Valois"
              className={`bg-sand-50 border px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-900 ${
                errors.name ? 'border-red-400' : 'border-[#E8E2D9]'
              }`}
            />
            {errors.name && <span className="text-[10px] text-red-500">{errors.name}</span>}
          </div>

          {/* Email */}
          <div className="flex flex-col space-y-1">
            <label className="text-[9px] tracking-widest font-sans uppercase font-bold text-charcoal-500 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-gold-500" /> Email Address
            </label>
            <input 
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="e.g. genevieve@monaco.mc"
              className={`bg-sand-50 border px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-900 ${
                errors.email ? 'border-red-400' : 'border-[#E8E2D9]'
              }`}
            />
            {errors.email && <span className="text-[10px] text-red-500">{errors.email}</span>}
          </div>

          {/* Phone */}
          <div className="flex flex-col space-y-1">
            <label className="text-[9px] tracking-widest font-sans uppercase font-bold text-charcoal-500 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-gold-500" /> Telephone (Optional)
            </label>
            <input 
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="+33 6 12 34 56 78"
              className="bg-sand-50 border border-[#E8E2D9] px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-900"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col space-y-1">
            <label className="text-[9px] tracking-widest font-sans uppercase font-bold text-charcoal-500 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-gold-500" /> Create Password
            </label>
            <input 
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="••••••••"
              className={`bg-sand-50 border px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-900 ${
                errors.password ? 'border-red-400' : 'border-[#E8E2D9]'
              }`}
            />
            {errors.password && <span className="text-[10px] text-red-500">{errors.password}</span>}
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col space-y-1">
            <label className="text-[9px] tracking-widest font-sans uppercase font-bold text-charcoal-500 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-gold-500" /> Confirm Password
            </label>
            <input 
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              placeholder="••••••••"
              className={`bg-sand-50 border px-4 py-2.5 text-xs focus:outline-none focus:border-gold-500 transition-colors text-charcoal-900 ${
                errors.confirmPassword ? 'border-red-400' : 'border-[#E8E2D9]'
              }`}
            />
            {errors.confirmPassword && <span className="text-[10px] text-red-500">{errors.confirmPassword}</span>}
          </div>

          {/* Terms Checkbox */}
          <div className="pt-2">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-charcoal-600 select-none">
              <input 
                type="checkbox"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleInputChange}
                className="mt-0.5 rounded border-[#E8E2D9] text-gold-600 focus:ring-gold-500 cursor-pointer"
              />
              <span className="text-[11px] leading-tight">
                I agree to the <span className="text-gold-600 font-semibold">Terms of Private Registry</span> and consent to receive confidential communications.
              </span>
            </label>
            {errors.agreeTerms && <span className="text-[10px] text-red-500 block mt-1">{errors.agreeTerms}</span>}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-charcoal-900 hover:bg-gold-500 hover:text-charcoal-900 text-white font-sans text-xs uppercase tracking-widest font-bold py-4 transition-all duration-300 border border-charcoal-900 hover:border-gold-500 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-4"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-gold-500" />
                <span>Enrolling Profile...</span>
              </>
            ) : (
              <>
                <span>Complete Registration</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Footer Navigation */}
        <div className="text-center mt-6 pt-6 border-t border-[#E8E2D9] text-xs text-charcoal-500">
          <span>Already registered? </span>
          <Link to="/login" className="text-gold-600 font-bold hover:text-gold-500 hover:underline transition-all">
            Sign in &rarr;
          </Link>
        </div>

        <div className="mt-4 flex justify-center items-center gap-1.5 text-[10px] text-charcoal-400">
          <ShieldCheck className="w-3.5 h-3.5 text-gold-500" />
          <span>Strict Discretion & Privacy Policy</span>
        </div>
      </div>
    </div>
  );
}
