import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import useAuth from '../hooks/useAuth';
import { showToast } from '../components/Toast';
import { Shield, Key, CheckCircle, XCircle, Sparkles, Mail, MapPin } from 'lucide-react';
import Spinner from '../components/Spinner';

export const Profile = () => {
  const { user, changePassword } = useAuth();
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const passwordCriteria = {
    length: newPassword.length >= 8 && newPassword.length <= 16,
    uppercase: /[A-Z]/.test(newPassword),
    specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword)
  };

  const validateForm = () => {
    const newErrors = {};

    if (!currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }

    if (!newPassword) {
      newErrors.newPassword = 'New password is required';
    } else {
      if (newPassword.length < 8 || newPassword.length > 16) {
        newErrors.newPassword = 'Password must be between 8 and 16 characters';
      } else if (!/[A-Z]/.test(newPassword)) {
        newErrors.newPassword = 'Password must contain at least one uppercase letter';
      } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
        newErrors.newPassword = 'Password must contain at least one special character';
      }
    }

    if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (Object.keys(touched).length > 0) {
      validateForm();
    }
  }, [currentPassword, newPassword, confirmPassword]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ currentPassword: true, newPassword: true, confirmPassword: true });

    if (!validateForm()) {
      showToast('Please correct validation errors first.', 'error');
      return;
    }

    setLoading(true);
    const result = await changePassword(currentPassword, newPassword);
    setLoading(false);

    if (result.success) {
      showToast('Password changed successfully!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTouched({});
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

  const roleLabels = {
    admin: 'System Administrator',
    owner: 'Store Owner',
    user: 'Normal User'
  };

  const roleGradients = {
    admin: 'from-rose-500 to-pink-500',
    owner: 'from-orange-500 to-rose-500',
    user: 'from-amber-500 to-orange-500'
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 relative animate-fade-in">
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 -z-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
        <div className="absolute bottom-10 left-10 -z-10 w-80 h-80 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Header Title Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl bg-gradient-to-r from-stone-900 to-amber-950 text-white shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(245,158,11,0.15),transparent_60%)]" />
          <div className="relative z-10 space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold uppercase tracking-wider mb-2 animate-bounce-slow">
              <Sparkles className="w-3.5 h-3.5" />
              Account Settings
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-stone-100 to-amber-200 bg-clip-text text-transparent">Profile & Security</h1>
            <p className="text-slate-400 text-sm max-w-xl">Manage your credentials, update your login details and view your role profile information.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-stone-200/80 p-6 space-y-6 shadow-xl shadow-slate-100/50 hover:shadow-xl transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />
            <div className="flex flex-col items-center text-center pt-4">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-550 text-white flex items-center justify-center font-extrabold text-3xl shadow-lg shadow-amber-500/20 border border-amber-400/20 transform hover:scale-105 transition-transform duration-300">
                {user?.name ? user.name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase() : 'U'}
              </div>
              <h2 className="text-xl font-extrabold text-slate-800 mt-4 tracking-tight">{user?.name}</h2>
              <span className={`inline-flex items-center px-4 py-1.5 mt-2.5 text-xs font-extrabold text-white bg-gradient-to-r ${roleGradients[user?.role] || 'from-slate-500 to-slate-600'} rounded-full shadow-sm`}>
                {roleLabels[user?.role] || user?.role}
              </span>
            </div>

            <div className="border-t border-stone-100 pt-6 space-y-4">
              <div className="space-y-1">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</span>
                <div className="flex items-center gap-2.5 text-slate-700 font-semibold text-sm">
                  <Mail className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="break-all">{user?.email}</span>
                </div>
              </div>
              <div className="space-y-1">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assigned Address</span>
                <div className="flex items-start gap-2.5 text-slate-700 font-semibold text-sm">
                  <MapPin className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
                  <span>{user?.address || 'Not Provided'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Change Password Form */}
          <div className="lg:col-span-2 bg-white/80 backdrop-blur-md rounded-3xl border border-stone-200/80 p-6 shadow-xl shadow-slate-100/50">
            <div className="flex items-center gap-3 border-b border-stone-100 pb-5 mb-6">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 flex items-center justify-center shadow-sm">
                <Shield className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-800 tracking-tight">Update Password</h3>
                <p className="text-xs text-slate-400">Regularly updates keep your account protected</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className={`block w-full pl-4 pr-10 py-3 border rounded-2xl focus:outline-none focus:ring-4 transition-all duration-300 text-sm font-semibold ${
                        touched.currentPassword && errors.currentPassword 
                          ? 'border-rose-350 focus:ring-rose-500/10 focus:border-rose-500 bg-rose-50/10' 
                          : 'border-stone-200 focus:ring-amber-500/10 focus:border-amber-500'
                      }`}
                      placeholder="Enter current account password"
                    />
                    <Key className="w-4 h-4 text-slate-400 absolute right-4 top-3.5" />
                  </div>
                  {touched.currentPassword && errors.currentPassword && (
                    <p className="text-xs text-rose-500 font-bold animate-fade-in">{errors.currentPassword}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={`block w-full pl-4 pr-10 py-3 border rounded-2xl focus:outline-none focus:ring-4 transition-all duration-300 text-sm font-semibold ${
                        touched.newPassword && errors.newPassword 
                          ? 'border-rose-350 focus:ring-rose-500/10 focus:border-rose-500 bg-rose-50/10' 
                          : 'border-stone-200 focus:ring-amber-500/10 focus:border-amber-500'
                      }`}
                      placeholder="Enter 8-16 char password"
                    />
                    <Key className="w-4 h-4 text-slate-400 absolute right-4 top-3.5" />
                  </div>
                  
                  {/* Password checklist */}
                  <div className="mt-4 p-4 bg-stone-50/50 rounded-2xl border border-stone-100 space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      {passwordCriteria.length ? (
                        <CheckCircle className="w-4.5 h-4.5 text-emerald-600 fill-emerald-50 shrink-0 animate-fade-in" />
                      ) : (
                        <XCircle className="w-4.5 h-4.5 text-slate-300 shrink-0" />
                      )}
                      <span className={`font-semibold ${passwordCriteria.length ? 'text-emerald-700' : 'text-slate-500'}`}>
                        Between 8 and 16 characters
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {passwordCriteria.uppercase ? (
                        <CheckCircle className="w-4.5 h-4.5 text-emerald-600 fill-emerald-50 shrink-0 animate-fade-in" />
                      ) : (
                        <XCircle className="w-4.5 h-4.5 text-slate-300 shrink-0" />
                      )}
                      <span className={`font-semibold ${passwordCriteria.uppercase ? 'text-emerald-700' : 'text-slate-500'}`}>
                        At least one uppercase letter
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {passwordCriteria.specialChar ? (
                        <CheckCircle className="w-4.5 h-4.5 text-emerald-600 fill-emerald-50 shrink-0 animate-fade-in" />
                      ) : (
                        <XCircle className="w-4.5 h-4.5 text-slate-300 shrink-0" />
                      )}
                      <span className={`font-semibold ${passwordCriteria.specialChar ? 'text-emerald-700' : 'text-slate-500'}`}>
                        At least one special character
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`block w-full pl-4 pr-10 py-3 border rounded-2xl focus:outline-none focus:ring-4 transition-all duration-300 text-sm font-semibold ${
                        touched.confirmPassword && errors.confirmPassword 
                          ? 'border-rose-350 focus:ring-rose-500/10 focus:border-rose-500 bg-rose-50/10' 
                          : 'border-stone-200 focus:ring-amber-500/10 focus:border-amber-500'
                      }`}
                      placeholder="Repeat your new password"
                    />
                    <Key className="w-4 h-4 text-slate-400 absolute right-4 top-3.5" />
                  </div>
                  {touched.confirmPassword && errors.confirmPassword && (
                    <p className="text-xs text-rose-500 font-bold animate-fade-in">{errors.confirmPassword}</p>
                  )}
                </div>
              </div>

              <div className="border-t border-stone-100 pt-5 mt-5 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-2xl shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-70 disabled:pointer-events-none"
                >
                  {loading ? (
                    <Spinner size="sm" />
                  ) : (
                    <>
                      <Key className="w-4 h-4" />
                      Save Password Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
