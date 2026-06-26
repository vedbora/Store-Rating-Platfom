import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { showToast } from '../components/Toast';
import { 
  Search, 
  Store, 
  SlidersHorizontal, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Plus, 
  Star,
  UserCheck,
  Mail,
  MapPin,
  Sparkles
} from 'lucide-react';
import Spinner, { FullPageSpinner } from '../components/Spinner';

export const AdminStores = () => {
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Query params
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Creation modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [ownerId, setOwnerId] = useState('');
  
  const [submittingStore, setSubmittingStore] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const fetchStores = async () => {
    setLoading(true);
    try {
      const response = await api.get('/stores', {
        params: {
          search,
          sortBy,
          order,
          page,
          limit: 10
        }
      });
      setStores(response.data.stores);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching stores:', error);
      showToast('Failed to load stores list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchOwners = async () => {
    try {
      const response = await api.get('/users', {
        params: {
          role: 'owner',
          limit: 100
        }
      });
      setOwners(response.data.users);
    } catch (error) {
      console.error('Error fetching store owners:', error);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [page, sortBy, order]);

  useEffect(() => {
    if (modalOpen) {
      fetchOwners();
    }
  }, [modalOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStores();
  };

  const validateForm = () => {
    const newErrors = {};

    if (!name) {
      newErrors.name = 'Store name is required';
    } else if (name.length < 3 || name.length > 60) {
      newErrors.name = 'Store name must be between 3 and 60 characters';
    }

    if (!email) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please provide a valid email format';
    }

    if (!address) {
      newErrors.address = 'Address is required';
    } else if (address.length > 400) {
      newErrors.address = 'Address cannot exceed 400 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (Object.keys(touched).length > 0) {
      validateForm();
    }
  }, [name, email, address]);

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateForm();
  };

  const handleCreateStore = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, address: true });

    if (!validateForm()) {
      showToast('Please correct validation errors first.', 'error');
      return;
    }

    setSubmittingStore(true);
    try {
      await api.post('/stores', {
        name,
        email,
        address,
        ownerId: ownerId ? parseInt(ownerId) : null
      });
      showToast('Store created successfully!', 'success');
      
      setName('');
      setEmail('');
      setAddress('');
      setOwnerId('');
      setTouched({});
      setModalOpen(false);
      
      fetchStores();
    } catch (error) {
      console.error('Error creating store:', error);
      showToast(error.response?.data?.message || 'Failed to create store.', 'error');
      if (error.response?.data?.errors) {
        const backendErrors = {};
        error.response.data.errors.forEach(err => {
          backendErrors[err.field] = err.message;
        });
        setErrors(backendErrors);
      }
    } finally {
      setSubmittingStore(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 relative animate-fade-in">
        {/* Background decorative blobs */}
        <div className="absolute top-0 right-0 -z-10 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
        <div className="absolute bottom-10 left-10 -z-10 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl bg-gradient-to-r from-stone-900 to-amber-950 text-white shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(245,158,11,0.15),transparent_60%)]" />
          <div className="relative z-10 space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold uppercase tracking-wider mb-2 animate-bounce-slow">
              <Sparkles className="w-3.5 h-3.5" />
              Manage Directory
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-stone-100 to-amber-200 bg-clip-text text-transparent">Store Directory</h1>
            <p className="text-stone-300 text-sm max-w-xl">Register new retail units, track performance ratings, and assign dedicated store owners.</p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="relative z-10 flex items-center justify-center gap-2.5 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-2xl shadow-lg shadow-amber-500/25 hover:shadow-amber-500/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 self-start md:self-center"
          >
            <Plus className="w-5 h-5" />
            Add New Store
          </button>
        </div>

        {/* Filters and Controls */}
        <div className="p-4 rounded-3xl bg-white/70 backdrop-blur-md border border-stone-200/80 shadow-lg shadow-slate-100/40 flex flex-col lg:flex-row gap-4 items-center justify-between transition-all duration-300">
          <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-96">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stores by name or address..."
              className="w-full pl-11 pr-24 py-3 bg-slate-50/50 border border-stone-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all duration-300 font-semibold"
            />
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
            <button
              type="submit"
              className="absolute right-2 top-2 bottom-2 px-4 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700 active:scale-95 transition-all duration-205 shadow-sm"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap gap-3 items-center w-full lg:w-auto justify-end">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
              <SlidersHorizontal className="w-4 h-4 text-amber-500" />
              <span>Sort By</span>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2.5 bg-slate-50/50 hover:bg-slate-50 border border-stone-200 rounded-xl text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition cursor-pointer"
            >
              <option value="name">Store Name</option>
              <option value="email">Email</option>
              <option value="address">Address</option>
              <option value="averageRating">Average Rating</option>
            </select>

            <select
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="px-4 py-2.5 bg-slate-50/50 hover:bg-slate-50 border border-stone-200 rounded-xl text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition cursor-pointer"
            >
              <option value="ASC">Ascending</option>
              <option value="DESC">Descending</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        {loading ? (
          <div className="py-20 bg-white/50 backdrop-blur-md rounded-3xl border border-stone-200/80 shadow-lg flex items-center justify-center">
            <FullPageSpinner />
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-stone-200/80 overflow-hidden shadow-xl shadow-slate-100/50 transition-all duration-300">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-stone-50 to-orange-50/30 text-stone-500 uppercase text-[11px] font-extrabold tracking-wider border-b border-stone-200/60">
                    <th className="px-8 py-5">Store Details</th>
                    <th className="px-8 py-5">Contact Email</th>
                    <th className="px-8 py-5">Address</th>
                    <th className="px-8 py-5">Store Owner</th>
                    <th className="px-8 py-5 text-center">Average Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {stores.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-20 text-slate-400 font-medium">
                        <Store className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                        No stores found matching criteria.
                      </td>
                    </tr>
                  ) : (
                    stores.map((store, index) => (
                      <tr 
                        key={store.id} 
                        className="hover:bg-orange-50/20 transition-colors duration-200 animate-fade-in-up"
                        style={{ animationDelay: `${index * 40}ms` }}
                      >
                        <td className="px-8 py-5 font-semibold text-slate-800">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 font-bold border border-orange-100">
                              <Store className="w-5 h-5" />
                            </div>
                            <div>
                              <span className="block font-bold text-stone-800 text-base">{store.name}</span>
                              <span className="text-xs text-slate-400">ID: {store.id}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5 text-slate-650 font-medium">{store.email}</td>
                        <td className="px-8 py-5 text-slate-500 font-medium max-w-[250px] truncate" title={store.address}>
                          {store.address}
                        </td>
                        <td className="px-8 py-5">
                          {store.owner ? (
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                                {store.owner.name.substring(0, 2)}
                              </div>
                              <div className="min-w-0">
                                <span className="block text-xs font-bold text-stone-800 truncate">{store.owner.name}</span>
                                <span className="block text-[10px] text-slate-400 truncate">{store.owner.email}</span>
                              </div>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                              Unallocated
                            </span>
                          )}
                        </td>
                        <td className="px-8 py-5 text-center">
                          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold justify-center ${
                            store.averageRating > 0 
                              ? 'bg-amber-50 border border-amber-200/60 text-amber-700 shadow-sm shadow-amber-500/5' 
                              : 'bg-stone-100 border border-stone-200/50 text-stone-400'
                          }`}>
                            <Star className={`w-3.5 h-3.5 ${store.averageRating > 0 ? 'fill-amber-400 text-amber-500' : 'text-stone-400'}`} />
                            <span>{store.averageRating > 0 ? store.averageRating.toFixed(2) : 'N/A'}</span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination footer */}
            {stores.length > 0 && (
              <div className="flex items-center justify-between border-t border-stone-100 px-8 py-5 bg-stone-50/50">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                  Page {page} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(p => Math.max(p - 1, 1))}
                    className="p-2 border border-stone-200 rounded-xl bg-white text-stone-600 hover:bg-stone-50 disabled:opacity-40 disabled:hover:bg-white active:scale-95 transition-all duration-150"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                    className="p-2 border border-stone-200 rounded-xl bg-white text-stone-600 hover:bg-stone-50 disabled:opacity-40 disabled:hover:bg-white active:scale-95 transition-all duration-150"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal Form for Creating Store */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-md animate-fade-in">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-stone-100 overflow-hidden animate-scale-in max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between px-6 py-5 border-b border-stone-100 bg-gradient-to-r from-stone-50 to-stone-100/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-650 font-bold border border-orange-100">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-stone-800 text-lg">Add New Store</h3>
                    <p className="text-xs text-stone-400">Add store details and allocate an owner.</p>
                  </div>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 hover:bg-stone-100 rounded-xl text-stone-400 hover:text-stone-600 transition-colors duration-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateStore} className="flex-1 overflow-y-auto">
                <div className="p-6 space-y-5">
                  {/* Store Name input */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-stone-450 uppercase tracking-wider">
                      Store Name
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onBlur={() => handleBlur('name')}
                        className={`block w-full pl-4 pr-10 py-3 border rounded-2xl focus:outline-none focus:ring-4 transition-all duration-300 text-sm font-semibold ${
                          touched.name && errors.name 
                            ? 'border-rose-350 focus:ring-rose-500/10 focus:border-rose-500 bg-rose-50/10' 
                            : 'border-stone-200 focus:ring-amber-500/10 focus:border-amber-500'
                        }`}
                        placeholder="e.g. Elite Electronics Hub"
                      />
                      <Store className="w-4 h-4 text-stone-400 absolute right-4 top-3.5" />
                    </div>
                    {touched.name && errors.name && (
                      <p className="text-xs text-rose-500 font-bold animate-fade-in">{errors.name}</p>
                    )}
                  </div>

                  {/* Store Email Input */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-stone-450 uppercase tracking-wider">
                      Store Contact Email
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => handleBlur('email')}
                        className={`block w-full pl-4 pr-10 py-3 border rounded-2xl focus:outline-none focus:ring-4 transition-all duration-300 text-sm font-semibold ${
                          touched.email && errors.email 
                            ? 'border-rose-350 focus:ring-rose-500/10 focus:border-rose-500 bg-rose-50/10' 
                            : 'border-stone-200 focus:ring-amber-500/10 focus:border-amber-500'
                        }`}
                        placeholder="e.g. operations@eliteelectronics.com"
                      />
                      <Mail className="w-4 h-4 text-stone-400 absolute right-4 top-3.5" />
                    </div>
                    {touched.email && errors.email && (
                      <p className="text-xs text-rose-500 font-bold animate-fade-in">{errors.email}</p>
                    )}
                  </div>

                  {/* Store Owner allocation dropdown */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-stone-450 uppercase tracking-wider">
                      Assign Owner
                    </label>
                    <select
                      value={ownerId}
                      onChange={(e) => setOwnerId(e.target.value)}
                      className="block w-full px-4 py-3 border border-stone-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all duration-300 text-sm font-semibold bg-white cursor-pointer"
                    >
                      <option value="">-- Unassigned (Allocate Later) --</option>
                      {owners.map(o => (
                        <option key={o.id} value={o.id}>
                          {o.name} ({o.email})
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-stone-400 font-medium flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-amber-500" />
                      Only registered accounts with role "Store Owner" are eligible.
                    </p>
                  </div>

                  {/* Store Address input */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-stone-450 uppercase tracking-wider">
                      Store Address
                    </label>
                    <div className="relative">
                      <textarea
                        required
                        rows="3"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        onBlur={() => handleBlur('address')}
                        className={`block w-full pl-4 pr-10 py-3 border rounded-2xl focus:outline-none focus:ring-4 transition-all duration-300 text-sm font-semibold ${
                          touched.address && errors.address 
                            ? 'border-rose-350 focus:ring-rose-500/10 focus:border-rose-500 bg-rose-50/10' 
                            : 'border-stone-200 focus:ring-amber-500/10 focus:border-amber-500'
                        }`}
                        placeholder="e.g. Suite 402, Tech Hub Boulevard, NY 10001"
                      />
                      <MapPin className="w-4 h-4 text-stone-400 absolute right-4 top-3.5" />
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-bold text-stone-500 mt-1">
                      <span>{touched.address && errors.address ? <span className="text-rose-500">{errors.address}</span> : ''}</span>
                      <span>{address.length} / 400</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 px-6 py-5 border-t border-stone-100 bg-stone-50 justify-end">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-5 py-2.5 border border-stone-200 rounded-xl text-stone-700 hover:bg-stone-100 transition-all duration-200 text-sm font-bold active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingStore}
                    className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl transition-all duration-200 text-sm font-bold shadow-md shadow-amber-500/10 active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
                  >
                    {submittingStore ? <Spinner size="sm" /> : 'Create Store'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminStores;
