import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { showToast } from '../components/Toast';
import { User, Mail, MapPin, Shield, Store, Star, ChevronLeft, Calendar, Sparkles } from 'lucide-react';
import { FullPageSpinner } from '../components/Spinner';

export const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUserDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/users/${id}`);
      setProfile(response.data);
    } catch (error) {
      console.error('Error fetching user details:', error);
      showToast('Failed to load user details.', 'error');
      navigate('/admin/users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, [id]);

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
        {/* Background decorative blobs */}
        <div className="absolute top-0 right-0 -z-10 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
        <div className="absolute bottom-10 left-10 -z-10 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Back Button & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-3xl bg-white/40 backdrop-blur-md border border-stone-200/60 shadow-sm">
          <button
            onClick={() => navigate('/admin/users')}
            className="p-3 border border-stone-200 hover:border-amber-300 hover:bg-amber-50/50 text-slate-500 hover:text-amber-700 rounded-2xl bg-white shadow-sm hover:shadow active:scale-95 transition-all duration-200 self-start animate-fade-in"
            title="Go Back to Users List"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-100 text-amber-700 text-[10px] font-bold uppercase tracking-wider mb-1 animate-bounce-slow">
              <Sparkles className="w-3 h-3" />
              Administrative View
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">User Account File</h1>
            <p className="text-slate-500 text-xs mt-0.5">Comprehensive audit profile and connectivity status.</p>
          </div>
        </div>

        {loading ? (
          <div className="py-20 bg-white/50 backdrop-blur-md rounded-3xl border border-stone-200/80 shadow-lg flex items-center justify-center">
            <FullPageSpinner />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* User Identity Panel */}
            <div className="lg:col-span-2 bg-white/85 backdrop-blur-md rounded-3xl border border-stone-200/80 p-6 space-y-6 shadow-xl shadow-slate-100/55 hover:shadow-xl transition-all duration-300 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />
              <div className="flex items-center gap-4 pb-6 border-b border-stone-100">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-550 text-white flex items-center justify-center font-extrabold text-xl flex-shrink-0 shadow-md">
                  {profile.name ? profile.name.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase() : 'U'}
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-800 leading-tight tracking-tight">{profile.name}</h2>
                  <span className={`inline-flex px-3 py-1 mt-2 text-xs font-bold text-white bg-gradient-to-r ${roleGradients[profile.role] || 'from-slate-500 to-slate-600'} rounded-full shadow-sm`}>
                    {roleLabels[profile.role]}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <Mail className="w-4 h-4 text-amber-500 animate-pulse-glow" />
                    Registered Email
                  </span>
                  <span className="text-sm font-semibold text-slate-700 break-all">{profile.email}</span>
                </div>

                <div className="space-y-1">
                  <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <Calendar className="w-4 h-4 text-amber-500" />
                    Creation Timestamp
                  </span>
                  <span className="text-sm font-semibold text-slate-700">
                    {new Date(profile.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="md:col-span-2 space-y-2">
                  <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <MapPin className="w-4.5 h-4.5 text-amber-500" />
                    Registered Home/Office Address
                  </span>
                  <span className="text-sm font-semibold text-slate-600 leading-relaxed block bg-stone-50/50 p-4 rounded-2xl border border-stone-200/60 shadow-inner">
                    {profile.address || 'No residential address configured.'}
                  </span>
                </div>
              </div>
            </div>

            {/* Store Association details card (If Store Owner) */}
            <div className="space-y-6">
              {profile.role === 'owner' ? (
                <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-stone-200/80 p-6 shadow-xl shadow-slate-100/50 space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-100">
                      <Store className="w-5 h-5 animate-bounce-slow" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-800 tracking-tight">Assigned Outlet</h3>
                      <p className="text-xs text-slate-400">Assigned business store information</p>
                    </div>
                  </div>

                  {profile.store ? (
                    <div className="space-y-5">
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Store Name
                        </span>
                        <span className="text-base font-extrabold text-slate-800 mt-1 block">
                          {profile.store.name}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-stone-50/50 p-3 rounded-2xl border border-stone-100">
                          <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                            Store Rating
                          </span>
                          <div className="flex items-center gap-1 mt-1 text-sm font-bold text-slate-800">
                            <Star className="w-4 h-4 text-amber-500 fill-amber-400 animate-bounce-slow" />
                            <span>{profile.store.averageRating > 0 ? profile.store.averageRating.toFixed(2) : '0.00'}</span>
                          </div>
                        </div>

                        <div className="bg-stone-50/50 p-3 rounded-2xl border border-stone-100">
                          <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                            Total Reviews
                          </span>
                          <span className="text-sm font-bold text-slate-800 mt-1 block">
                            {profile.store.totalRatings} submitted
                          </span>
                        </div>
                      </div>

                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Outlet Address
                        </span>
                        <span className="text-xs font-semibold text-slate-500 mt-1 block leading-relaxed">
                          {profile.store.address}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 bg-stone-50/50 border-2 border-dashed border-stone-200 rounded-3xl">
                      <Store className="w-10 h-10 text-slate-350 mx-auto mb-2" />
                      <p className="text-xs text-rose-500 font-bold italic">No Connected Store</p>
                      <p className="text-[10px] text-slate-450 mt-1.5 px-4 leading-relaxed">
                        Navigate to Store Management directory to register a store and assign it to this owner.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* Profile general note for non-owners */
                <div className="bg-amber-50/40 border border-amber-100/80 rounded-3xl p-6 shadow-md shadow-amber-100/10 space-y-3">
                  <div className="flex items-center gap-2 text-amber-800">
                    <Shield className="w-5 h-5 text-amber-650" />
                    <h3 className="font-extrabold text-slate-800 tracking-tight">System Access Level</h3>
                  </div>
                  <p className="text-slate-555 text-xs leading-relaxed font-medium">
                    This account is registered with the role of <b>{roleLabels[profile.role]}</b>. 
                    Administrators have full visibility into profiles. Business store association boxes are only displayed for Store Owners.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default UserDetails;
