import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { showToast } from '../components/Toast';
import { Mail, Lock, ShieldAlert, ArrowRight, Sparkles } from 'lucide-react';
import Spinner from '../components/Spinner';

export const AdminLogin = () => {
  const { login, logout, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // If already logged in as admin, redirect immediately
  useEffect(() => {
    if (user && user.role === 'admin') {
      navigate('/admin');
    }
  }, [user, navigate]);

  const validateForm = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please provide a valid email address';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      if (result.user.role !== 'admin') {
        logout();
        showToast('Access Denied: Only administrators are permitted to log in through this portal.', 'error');
        setErrors({ email: 'This account does not have administrator privileges.' });
      } else {
        showToast('Admin logged in successfully!', 'success');
        navigate('/admin');
      }
    } else {
      showToast(result.message, 'error');
      if (result.errors) {
        const backendErrors = {};
        result.errors.forEach(err => {
          backendErrors[err.field] = err.message;
        });
        setErrors(backendErrors);
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-rose-50/50 via-orange-50/30 to-amber-50/50 px-6 py-12 relative overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-rose-600/10 rounded-full filter blur-[120px] pointer-events-none animate-float-1" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-red-500/10 rounded-full filter blur-[120px] pointer-events-none animate-float-2" />
      
      {/* Decorative Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.06]" style={{
        backgroundImage: 'linear-gradient(rgba(244,63,94,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(244,63,94,0.06) 1px, transparent 1px)',
        backgroundSize: '60px 60px'
      }} />

      <div className="w-full max-w-md space-y-8 glass-panel-warm p-8 rounded-3xl shadow-2xl shadow-rose-950/10 relative z-10 animate-scale-in">
        {/* Glow effect behind card */}
        <div className="absolute -inset-1 bg-gradient-to-r from-rose-500/10 via-red-500/10 to-orange-500/10 rounded-3xl blur-xl -z-10" />
        
        <div className="flex flex-col items-center">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-red-650 text-white shadow-xl shadow-rose-500/30 mb-5 animate-pulse-glow">
            <ShieldAlert className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">Admin Console</h2>
          <p className="mt-2 text-sm text-stone-600 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
            Authorized Personnel Login Only
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4 rounded-md">
            <div>
              <label htmlFor="email-address" className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Admin Email</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-stone-400 group-focus-within:text-rose-500 transition-colors" />
                </div>
                <input
                  id="email-address"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`block w-full pl-11 pr-4 py-3.5 border rounded-xl bg-white/50 text-stone-950 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:bg-white transition-all duration-300 ${
                    errors.email ? 'border-rose-500/60 focus:ring-rose-500/50' : 'border-stone-200 hover:border-rose-300 focus:border-rose-500/50'
                  }`}
                  placeholder="admin@store.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs text-rose-500 font-medium animate-fade-in">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Security Key / Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-stone-400 group-focus-within:text-rose-500 transition-colors" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`block w-full pl-11 pr-4 py-3.5 border rounded-xl bg-white/50 text-stone-950 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:bg-white transition-all duration-300 ${
                    errors.password ? 'border-rose-500/60 focus:ring-rose-500/50' : 'border-stone-200 hover:border-rose-300 focus:border-rose-500/50'
                  }`}
                  placeholder="••••••••••••"
                />
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-rose-500 font-medium animate-fade-in">{errors.password}</p>
              )}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-gradient-to-r from-rose-600 to-red-650 hover:from-rose-500 hover:to-red-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 transition-all duration-300 disabled:opacity-75 shadow-lg shadow-rose-600/25 hover:shadow-xl hover:shadow-rose-600/30 hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? (
                <Spinner size="sm" />
              ) : (
                <span className="flex items-center gap-2">
                  Authenticate <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </button>
          </div>
        </form>

        <div className="text-center mt-6 space-y-3">
          <div className="pt-2 border-t border-stone-200/60">
            <Link to="/login" className="text-xs font-semibold text-stone-500 hover:text-stone-700 transition-colors duration-300 underline underline-offset-4">
              Looking for User / Store Owner Login?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
