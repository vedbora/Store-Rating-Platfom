import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { showToast } from '../components/Toast';
import { Mail, Lock, Star, ArrowRight, Sparkles } from 'lucide-react';
import Spinner from '../components/Spinner';

export const Login = () => {
  const { login, logout, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // If already logged in, redirect immediately
  useEffect(() => {
    if (user) {
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'owner') navigate('/owner');
      else navigate('/dashboard');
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
      if (result.user.role === 'admin') {
        logout();
        showToast('Admin login is not permitted here. Please use the Admin Portal.', 'error');
        setErrors({ email: 'Admins must log in through the Admin Portal.' });
      } else {
        showToast('Logged in successfully!', 'success');
        if (result.user.role === 'owner') {
          navigate('/owner');
        } else {
          navigate('/dashboard');
        }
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
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 px-6 py-12 relative overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-amber-400/15 rounded-full filter blur-[120px] pointer-events-none animate-float-1" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-orange-400/15 rounded-full filter blur-[120px] pointer-events-none animate-float-2" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-rose-400/10 rounded-full filter blur-[100px] pointer-events-none animate-float-1" />
      
      {/* Decorative Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.06]" style={{
        backgroundImage: 'linear-gradient(rgba(245,158,11,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.06) 1px, transparent 1px)',
        backgroundSize: '60px 60px'
      }} />

      <div className="w-full max-w-md space-y-8 glass-panel-warm p-8 rounded-3xl shadow-2xl shadow-amber-900/10 relative z-10 animate-scale-in">
        {/* Glow effect behind card */}
        <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 rounded-3xl blur-xl -z-10" />
        
        <div className="flex flex-col items-center">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-xl shadow-amber-500/30 mb-5 animate-pulse-glow">
            <Star className="w-7 h-7 fill-current text-white" />
          </div>
          <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">Welcome Back</h2>
          <p className="mt-2 text-sm text-stone-600 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Sign in to the Store Rating Platform
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4 rounded-md">
            <div>
              <label htmlFor="email-address" className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-stone-400 group-focus-within:text-amber-500 transition-colors" />
                </div>
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`block w-full pl-11 pr-4 py-3.5 border rounded-xl bg-white/50 text-stone-950 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white transition-all duration-300 ${
                    errors.email ? 'border-rose-500/60 focus:ring-rose-500/50' : 'border-stone-200 hover:border-amber-300 focus:border-amber-500/50'
                  }`}
                  placeholder="Enter your email"
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs text-rose-500 font-medium animate-fade-in">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-stone-400 group-focus-within:text-amber-500 transition-colors" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`block w-full pl-11 pr-4 py-3.5 border rounded-xl bg-white/50 text-stone-950 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white transition-all duration-300 ${
                    errors.password ? 'border-rose-500/60 focus:ring-rose-500/50' : 'border-stone-200 hover:border-amber-300 focus:border-amber-500/50'
                  }`}
                  placeholder="Enter your password"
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
              className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-all duration-300 disabled:opacity-75 shadow-lg shadow-amber-500/25 hover:shadow-xl hover:shadow-amber-500/30 hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? (
                <Spinner size="sm" />
              ) : (
                <span className="flex items-center gap-2">
                  Sign In <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </button>
          </div>
        </form>

        <div className="text-center mt-6 space-y-3">
          <p className="text-sm text-stone-600">
            Don't have a rating account?{' '}
            <Link to="/register" className="font-bold text-amber-600 hover:text-amber-700 transition-colors duration-300 underline underline-offset-4 decoration-amber-600/30 hover:decoration-amber-700/50">
              Create User Profile
            </Link>
          </p>
          <div className="pt-2 border-t border-stone-200/60">
            <Link to="/admin/login" className="text-xs font-semibold text-stone-500 hover:text-stone-700 transition-colors duration-300 underline underline-offset-4">
              Are you an Administrator? Access Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
