import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { showToast } from '../components/Toast';
import { User, Mail, Lock, MapPin, Star, CheckCircle, XCircle, Sparkles } from 'lucide-react';
import Spinner from '../components/Spinner';

export const Register = () => {
  const { register, user } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Real-time password validation state
  const passwordCriteria = {
    length: password.length >= 8 && password.length <= 16,
    uppercase: /[A-Z]/.test(password),
    specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password)
  };

  // Real-time name validation state
  const nameCriteria = {
    length: name.length >= 2
  };

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'owner') navigate('/owner');
      else navigate('/dashboard');
    }
  }, [user, navigate]);

  const validateForm = () => {
    const newErrors = {};

    if (!name) {
      newErrors.name = 'Name is required';
    } else if (name.length < 2) {
      newErrors.name = `Name must be at least 2 characters (Current: ${name.length})`;
    }

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please provide a valid email format';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else {
      if (password.length < 8 || password.length > 16) {
        newErrors.password = 'Password must be between 8 and 16 characters';
      } else if (!/[A-Z]/.test(password)) {
        newErrors.password = 'Password must contain at least one uppercase letter';
      } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        newErrors.password = 'Password must contain at least one special character';
      }
    }

    if (!address) {
      newErrors.address = 'Address is required';
    } else if (address.length > 400) {
      newErrors.address = `Address cannot exceed 400 characters (Current: ${address.length})`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Run validation on value changes once touched
  useEffect(() => {
    if (Object.keys(touched).length > 0) {
      validateForm();
    }
  }, [name, email, password, address]);

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Touch all fields
    setTouched({ name: true, email: true, password: true, address: true });
    
    if (!validateForm()) {
      showToast('Please correct validation errors first.', 'error');
      return;
    }

    setLoading(true);
    const result = await register(name, email, password, address);
    setLoading(false);

    if (result.success) {
      showToast('Registration successful! Welcome.', 'success');
      navigate('/dashboard');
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

  const CriteriaItem = ({ met, text }) => (
    <div className="flex items-center gap-1.5 transition-all duration-300">
      {met ? (
        <CheckCircle className="w-3.5 h-3.5 text-emerald-500 animate-scale-in" />
      ) : (
        <XCircle className="w-3.5 h-3.5 text-stone-400" />
      )}
      <span className={`transition-colors duration-300 ${met ? 'text-emerald-500' : 'text-stone-500'}`}>
        {text}
      </span>
    </div>
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 px-6 py-12 relative overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-amber-400/15 rounded-full filter blur-[120px] pointer-events-none animate-float-1" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-orange-400/15 rounded-full filter blur-[120px] pointer-events-none animate-float-2" />

      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.06]" style={{
        backgroundImage: 'linear-gradient(rgba(245,158,11,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.06) 1px, transparent 1px)',
        backgroundSize: '60px 60px'
      }} />

      <div className="w-full max-w-lg space-y-8 glass-panel-warm p-8 rounded-3xl shadow-2xl shadow-amber-900/10 relative z-10 animate-scale-in">
        <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 rounded-3xl blur-xl -z-10" />

        <div className="flex flex-col items-center">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-xl shadow-amber-500/30 mb-5 animate-pulse-glow">
            <Star className="w-7 h-7 fill-current text-white" />
          </div>
          <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">Create Profile</h2>
          <p className="mt-2 text-sm text-stone-600 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Register as a Normal User to rate stores
          </p>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Name Input */}
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Full Name</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-stone-400 group-focus-within:text-amber-500 transition-colors" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => handleBlur('name')}
                  className={`block w-full pl-11 pr-4 py-3 border rounded-xl bg-white/50 text-stone-955 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white transition-all duration-300 ${
                    touched.name && errors.name ? 'border-rose-500/60 focus:ring-rose-500/50' : 'border-stone-200 hover:border-amber-300 focus:border-amber-500/50'
                  }`}
                  placeholder="e.g. John Doe"
                />
              </div>
              
              {/* Real-time Name Validation indicator */}
              <div className="flex items-center gap-1.5 mt-2 px-1 text-xs">
                <CriteriaItem met={nameCriteria.length} text={`At least 2 characters (Current: ${name.length})`} />
              </div>
            </div>

            {/* Email Input */}
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-stone-400 group-focus-within:text-amber-500 transition-colors" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => handleBlur('email')}
                  className={`block w-full pl-11 pr-4 py-3 border rounded-xl bg-white/50 text-stone-955 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white transition-all duration-300 ${
                    touched.email && errors.email ? 'border-rose-500/60 focus:ring-rose-500/50' : 'border-stone-200 hover:border-amber-300 focus:border-amber-500/50'
                  }`}
                  placeholder="e.g. user@store.com"
                />
              </div>
              {touched.email && errors.email && (
                <p className="mt-1.5 text-xs text-rose-500 font-medium px-1 animate-fade-in">{errors.email}</p>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-stone-400 group-focus-within:text-amber-500 transition-colors" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => handleBlur('password')}
                  className={`block w-full pl-11 pr-4 py-3 border rounded-xl bg-white/50 text-stone-955 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white transition-all duration-300 ${
                    touched.password && errors.password ? 'border-rose-500/60 focus:ring-rose-500/50' : 'border-stone-200 hover:border-amber-300 focus:border-amber-500/50'
                  }`}
                  placeholder="8 to 16 characters"
                />
              </div>
              
              {/* Password checklist indicators */}
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 px-1 text-[11px] leading-tight">
                <CriteriaItem met={passwordCriteria.length} text="8-16 chars" />
                <CriteriaItem met={passwordCriteria.uppercase} text="1+ Uppercase" />
                <CriteriaItem met={passwordCriteria.specialChar} text="1+ Special Symbol" />
              </div>
            </div>

            {/* Address Input */}
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">Address (Max 400 characters)</label>
              <div className="relative group">
                <div className="absolute top-3 left-3.5 pointer-events-none">
                  <MapPin className="h-5 w-5 text-stone-400 group-focus-within:text-amber-500 transition-colors" />
                </div>
                <textarea
                  required
                  rows="3"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onBlur={() => handleBlur('address')}
                  className={`block w-full pl-11 pr-4 py-3 border rounded-xl bg-white/50 text-stone-955 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white transition-all duration-300 ${
                    touched.address && errors.address ? 'border-rose-500/60 focus:ring-rose-500/50' : 'border-stone-200 hover:border-amber-300 focus:border-amber-500/50'
                  }`}
                  placeholder="Provide physical or mailing address"
                />
              </div>
              <div className="flex justify-between items-center mt-1.5 px-1 text-xs text-stone-500">
                <span>{touched.address && errors.address ? <span className="text-rose-500 animate-fade-in">{errors.address}</span> : ''}</span>
                <span className={`transition-colors ${address.length > 400 ? 'text-rose-500 font-semibold' : ''}`}>
                  {address.length}/400 chars
                </span>
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-all duration-300 disabled:opacity-75 mt-4 shadow-lg shadow-amber-500/25 hover:shadow-xl hover:shadow-amber-500/30 hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? <Spinner size="sm" /> : 'Register Normal User'}
            </button>
          </div>
        </form>

        <div className="text-center mt-6">
          <p className="text-sm text-stone-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-amber-600 hover:text-amber-700 transition-colors duration-300 underline underline-offset-4 decoration-amber-600/30 hover:decoration-amber-700/50">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
