import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { showToast } from '../components/Toast';
import { Star, Inbox, ShieldAlert, Award, Calendar, TrendingUp, Sparkles } from 'lucide-react';
import { FullPageSpinner } from '../components/Spinner';

export const OwnerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/dashboard/owner');
      setData(response.data);
    } catch (error) {
      console.error('Error fetching owner dashboard:', error);
      showToast('Failed to load store metrics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="animate-fade-in-up">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-amber-500" />
            Owner Dashboard
          </h1>
          <p className="text-slate-500 mt-1">Track store metrics and view customer rating logs</p>
        </div>

        {loading ? (
          <FullPageSpinner />
        ) : !data.hasStore ? (
          /* Unassigned Owner Warning */
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/60 rounded-2xl p-8 max-w-2xl mx-auto text-center space-y-4 shadow-sm animate-scale-in">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white mx-auto shadow-lg shadow-amber-500/20">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">No Store Assigned</h3>
            <p className="text-slate-500 text-sm leading-relaxed max-w-md mx-auto">
              You are currently registered as a Store Owner, but no store has been assigned to your account.
              Please reach out to the System Administrator to register and connect your store.
            </p>
          </div>
        ) : (
          /* Store Owner Content */
          <div className="space-y-8">
            {/* Store Information Banner */}
            <div className="bg-gradient-to-r from-stone-900 to-amber-950 rounded-3xl p-6 text-white shadow-xl shadow-amber-950/15 relative overflow-hidden animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(245,158,11,0.15),transparent_60%)]" />
              <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full filter blur-xl animate-float-1" />
              <div className="absolute -left-5 -top-5 w-32 h-32 bg-white/5 rounded-full filter blur-xl animate-float-2" />
              <div className="relative z-10">
                <span className="text-xs font-bold uppercase tracking-wider bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10 inline-flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                  My Store
                </span>
                <h2 className="text-2xl font-extrabold mt-3 tracking-tight bg-gradient-to-r from-white via-stone-100 to-amber-200 bg-clip-text text-transparent">{data.storeName}</h2>
                <p className="text-stone-300 text-sm mt-1">{data.storeAddress}</p>
              </div>
            </div>

            {/* Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Average Rating Card */}
              <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-stone-200/60 shadow-sm flex items-center gap-5 hover-card-trigger group animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform duration-300">
                  <Star className="w-7 h-7 fill-current" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Average Score
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-extrabold text-slate-800">
                      {data.averageRating > 0 ? data.averageRating.toFixed(2) : '0.00'}
                    </span>
                    <span className="text-slate-400 text-sm font-medium">/ 5.00</span>
                  </div>
                </div>
              </div>

              {/* Total Ratings Card */}
              <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-stone-200/60 shadow-sm flex items-center gap-5 hover-card-trigger group animate-fade-in-up" style={{ animationDelay: '300ms' }}>
                <div className="w-14 h-14 bg-gradient-to-br from-stone-700 to-stone-900 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-stone-850/20 group-hover:scale-110 transition-transform duration-300">
                  <Award className="w-7 h-7 animate-bounce-slow" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Total Ratings
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-extrabold text-slate-800">
                      {data.totalRatings}
                    </span>
                    <span className="text-slate-400 text-sm font-medium">reviews</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Review Logs Table */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-stone-200/60 overflow-hidden shadow-sm animate-fade-in-up" style={{ animationDelay: '400ms' }}>
              <div className="px-6 py-5 border-b border-stone-100 bg-gradient-to-r from-stone-50 to-orange-50/30">
                <h3 className="font-bold text-slate-800 text-lg">Ratings Log</h3>
                <p className="text-xs text-slate-400">List of users who rated your store</p>
              </div>

              {data.ratings.length === 0 ? (
                <div className="text-center py-16">
                  <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h4 className="font-bold text-slate-800">No ratings yet</h4>
                  <p className="text-slate-400 text-sm max-w-xs mx-auto mt-1">
                    Ratings from normal users will show up here once they are submitted.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gradient-to-r from-stone-50 to-orange-50/20 text-stone-500 uppercase text-[10px] font-bold tracking-wider border-b border-stone-100">
                        <th className="px-6 py-4">User Name</th>
                        <th className="px-6 py-4">User Email</th>
                        <th className="px-6 py-4 text-center">Rating</th>
                        <th className="px-6 py-4">Rating Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 text-sm">
                      {data.ratings.map((rating, index) => (
                        <tr key={rating.id} className="hover:bg-orange-50/20 transition-colors duration-300" style={{ animationDelay: `${index * 50}ms` }}>
                          <td className="px-6 py-4 font-bold text-slate-800">{rating.userName}</td>
                          <td className="px-6 py-4 text-slate-500">{rating.userEmail}</td>
                          <td className="px-6 py-4 text-center">
                            <div className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/60 px-2.5 py-1 rounded-full text-amber-700 text-xs font-bold justify-center shadow-sm">
                              <Star className="w-3.5 h-3.5 fill-current animate-bounce-slow" />
                              <span>{rating.rating}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-500">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-4 h-4 text-slate-400" />
                              <span>{formatDate(rating.date)}</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default OwnerDashboard;
