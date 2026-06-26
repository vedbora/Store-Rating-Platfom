import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { showToast } from '../components/Toast';
import { Users, Store, Star, ArrowRight, ShieldCheck, TrendingUp, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FullPageSpinner } from '../components/Spinner';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await api.get('/dashboard/admin');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching admin stats:', error);
      showToast('Failed to load dashboard metrics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Banner */}
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-3xl p-8 text-white shadow-xl shadow-amber-500/15 relative overflow-hidden animate-fade-in-up">
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full filter blur-xl animate-float-1" />
          <div className="absolute -left-5 -top-5 w-32 h-32 bg-white/5 rounded-full filter blur-xl animate-float-2" />
          <div className="space-y-3 max-w-xl relative z-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
              <ShieldCheck className="w-3.5 h-3.5" />
              Administrative Portal
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight">System Dashboard</h2>
            <p className="text-orange-50 text-sm leading-relaxed">
              Welcome back to the Admin Dashboard. Manage all system operations, register stores, assign owners, and track platform-wide rating records.
            </p>
          </div>
        </div>

        {loading ? (
          <FullPageSpinner />
        ) : (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Total Users Card */}
              <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-stone-200/60 shadow-sm flex items-center gap-5 hover-card-trigger group animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform duration-300">
                  <Users className="w-7 h-7" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-stone-400 uppercase tracking-wider">
                    Total Users
                  </span>
                  <span className="text-3xl font-extrabold text-stone-800 block mt-1">
                    {stats?.totalUsers}
                  </span>
                </div>
              </div>

              {/* Total Stores Card */}
              <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-stone-200/60 shadow-sm flex items-center gap-5 hover-card-trigger group animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform duration-300">
                  <Store className="w-7 h-7" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-stone-400 uppercase tracking-wider">
                    Total Stores
                  </span>
                  <span className="text-3xl font-extrabold text-stone-800 block mt-1">
                    {stats?.totalStores}
                  </span>
                </div>
              </div>

              {/* Total Ratings Card */}
              <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-stone-200/60 shadow-sm flex items-center gap-5 hover-card-trigger group animate-fade-in-up" style={{ animationDelay: '300ms' }}>
                <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform duration-300">
                  <Star className="w-7 h-7 fill-current" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-stone-400 uppercase tracking-wider">
                    Total Ratings
                  </span>
                  <span className="text-3xl font-extrabold text-stone-800 block mt-1">
                    {stats?.totalRatings}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions Shortcuts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* User management shortcut */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-stone-200/60 p-6 shadow-sm hover-card-trigger group animate-fade-in-up" style={{ animationDelay: '400ms' }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-amber-500/20">
                    <Users className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-stone-800">
                    User Profiles Management
                  </h3>
                </div>
                <p className="text-stone-500 text-sm leading-relaxed">
                  Register new administrators, store owners, or standard users. Search, filter, and sort profiles, and view user-specific details.
                </p>
                <Link
                  to="/admin/users"
                  className="inline-flex items-center gap-2 mt-5 text-sm font-bold text-amber-600 hover:text-orange-600 transition-colors duration-300"
                >
                  Go to Users Directory
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
                </Link>
              </div>

              {/* Store management shortcut */}
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-stone-200/60 p-6 shadow-sm hover-card-trigger group animate-fade-in-up" style={{ animationDelay: '500ms' }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
                    <Store className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-stone-800">
                    Stores & Owners Alignment
                  </h3>
                </div>
                <p className="text-stone-500 text-sm leading-relaxed">
                  Register stores and assign available owners. Search, sort by ratings, and track store average scores.
                </p>
                <Link
                  to="/admin/stores"
                  className="inline-flex items-center gap-2 mt-5 text-sm font-bold text-emerald-600 hover:text-teal-600 transition-colors duration-300"
                >
                  Go to Stores Directory
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
