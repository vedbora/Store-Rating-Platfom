import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { showToast } from '../components/Toast';
import { Search, Star, Store, SlidersHorizontal, ChevronLeft, ChevronRight, X, Sparkles } from 'lucide-react';
import Spinner, { FullPageSpinner } from '../components/Spinner';

export const UserDashboard = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal Rating states
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [hoverValue, setHoverValue] = useState(null);
  const [submittingRating, setSubmittingRating] = useState(false);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const response = await api.get('/stores', {
        params: {
          search,
          sortBy,
          order,
          page,
          limit: 6
        }
      });
      setStores(response.data.stores);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching stores:', error);
      showToast('Failed to load stores directory.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [page, sortBy, order]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStores();
  };

  const openRatingModal = (store) => {
    setSelectedStore(store);
    setRatingValue(store.userSubmittedRating || 5);
    setModalOpen(true);
  };

  const handleRatingSubmit = async () => {
    setSubmittingRating(true);
    try {
      if (selectedStore.userSubmittedRating) {
        // Update rating
        await api.put(`/ratings/${selectedStore.userRatingId}`, {
          rating: ratingValue
        });
        showToast('Your rating has been updated successfully!', 'success');
      } else {
        // Submit rating
        await api.post('/ratings', {
          storeId: selectedStore.id,
          rating: ratingValue
        });
        showToast('Your rating has been submitted successfully!', 'success');
      }
      setModalOpen(false);
      fetchStores(); // Refresh store ratings & averages
    } catch (error) {
      console.error('Error submitting rating:', error);
      showToast(error.response?.data?.message || 'Failed to submit rating.', 'error');
    } finally {
      setSubmittingRating(false);
    }
  };

  const ratingLabels = {
    1: '⭐ Poor',
    2: '⭐⭐ Fair',
    3: '⭐⭐⭐ Good',
    4: '⭐⭐⭐⭐ Very Good',
    5: '⭐⭐⭐⭐⭐ Excellent'
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in-up">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <Sparkles className="w-7 h-7 text-amber-500 animate-bounce-slow" />
              Stores Directory
            </h1>
            <p className="text-slate-500 mt-1">Browse, search, and submit ratings for local stores</p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-stone-200/60 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by store name or address..."
              className="w-full pl-10 pr-24 py-2.5 border border-stone-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all duration-300 bg-white"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg text-xs font-bold hover:from-amber-600 hover:to-orange-600 transition-all duration-300 hover:shadow-md hover:shadow-amber-500/20"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap gap-3 items-center w-full md:w-auto">
            <div className="flex items-center gap-2 text-stone-500 text-sm font-medium">
              <SlidersHorizontal className="w-4 h-4 text-amber-500" />
              <span>Sort:</span>
            </div>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-stone-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all duration-300 bg-white cursor-pointer"
            >
              <option value="name">Store Name</option>
              <option value="address">Address</option>
              <option value="averageRating">Average Rating</option>
            </select>

            <select
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="px-3 py-2 border border-stone-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all duration-300 bg-white cursor-pointer"
            >
              <option value="ASC">Ascending</option>
              <option value="DESC">Descending</option>
            </select>
          </div>
        </div>

        {/* Store Cards Grid */}
        {loading ? (
          <FullPageSpinner />
        ) : stores.length === 0 ? (
          <div className="text-center py-16 bg-white/80 backdrop-blur-sm border border-stone-200/60 rounded-2xl animate-fade-in-up">
            <Store className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No stores found</h3>
            <p className="text-slate-400 max-w-sm mx-auto text-sm mt-1">
              Try adjusting your search criteria or sorting order.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stores.map((store, index) => (
              <div
                key={store.id}
                style={{ animationDelay: `${index * 80}ms` }}
                className="bg-white/80 backdrop-blur-sm rounded-2xl border border-stone-200/60 p-6 flex flex-col justify-between shadow-sm hover:shadow-xl hover:shadow-amber-500/5 transition-all duration-500 group hover:border-amber-200/80 hover:-translate-y-1 animate-fade-in-up"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-lg text-slate-800 group-hover:text-amber-600 transition-colors duration-300 truncate">
                      {store.name}
                    </h3>
                    <div className="flex items-center gap-1 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/60 px-2.5 py-1 rounded-full flex-shrink-0 text-amber-700 text-xs font-bold shadow-sm">
                      <Star className="w-3.5 h-3.5 fill-current animate-bounce-slow" />
                      <span>{store.averageRating > 0 ? store.averageRating.toFixed(1) : 'N/A'}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{store.email}</p>
                  <p className="text-sm text-slate-500 mt-3 line-clamp-2 min-h-[40px] leading-relaxed">
                    {store.address}
                  </p>
                </div>

                <div className="border-t border-stone-100 pt-4 mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Your Rating
                    </span>
                    {store.userSubmittedRating ? (
                      <div className="flex items-center gap-1 mt-1 text-slate-800 text-sm font-bold">
                        <Star className="w-4 h-4 text-amber-500 fill-current" />
                        <span>{store.userSubmittedRating} / 5</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic block mt-1">Not rated yet</span>
                    )}
                  </div>

                  <button
                    onClick={() => openRatingModal(store)}
                    className={`w-full sm:w-auto px-4 py-2.5 text-xs font-bold rounded-xl border transition-all duration-300 hover:scale-[1.03] active:scale-[0.97] ${
                      store.userSubmittedRating
                        ? 'text-amber-600 border-amber-200/80 bg-amber-50 hover:bg-amber-100 hover:shadow-md hover:shadow-amber-500/10'
                        : 'text-white border-transparent bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-md shadow-amber-500/20 hover:shadow-lg hover:shadow-amber-500/30'
                    }`}
                  >
                    {store.userSubmittedRating ? '✏️ Update Rating' : '⭐ Submit Rating'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && stores.length > 0 && (
          <div className="flex items-center justify-between border-t border-stone-200/60 pt-5 animate-fade-in">
            <span className="text-sm text-slate-500 font-medium">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                className="p-2.5 border border-stone-200/80 rounded-xl bg-white text-slate-600 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200 disabled:opacity-50 transition-all duration-300"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                className="p-2.5 border border-stone-200/80 rounded-xl bg-white text-slate-600 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200 disabled:opacity-50 transition-all duration-300"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Interactive Rating Modal */}
        {modalOpen && selectedStore && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-md p-4 animate-fade-in">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl shadow-amber-950/10 border border-stone-200/60 overflow-hidden animate-scale-in">
              <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-gradient-to-r from-stone-50 to-orange-50/30">
                <h3 className="font-bold text-slate-800 text-lg">
                  {selectedStore.userSubmittedRating ? '✏️ Update Store Rating' : '⭐ Rate Store'}
                </h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 hover:rotate-90 transition-all duration-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 text-center space-y-6">
                <div>
                  <h4 className="font-bold text-slate-800 text-xl">{selectedStore.name}</h4>
                  <p className="text-sm text-slate-400 mt-1 leading-snug">{selectedStore.address}</p>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Select Stars (1-5)
                  </label>
                  <div className="flex justify-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingValue(star)}
                        onMouseEnter={() => setHoverValue(star)}
                        onMouseLeave={() => setHoverValue(null)}
                        className="p-1 focus:outline-none transition-all duration-200 hover:scale-125 active:scale-95"
                      >
                        <Star
                          className={`w-10 h-10 transition-all duration-200 ${
                            star <= (hoverValue || ratingValue)
                              ? 'text-amber-400 fill-current drop-shadow-md'
                              : 'text-stone-200 hover:text-stone-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="block text-sm font-bold text-slate-700 mt-2 animate-fade-in">
                    {ratingLabels[ratingValue]}
                  </span>
                </div>
              </div>

              <div className="flex gap-3 px-6 py-4 border-t border-stone-100 bg-gradient-to-r from-stone-50 to-orange-50/30 justify-end">
                <button
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 border border-stone-200 rounded-xl text-slate-700 hover:bg-slate-100 transition-all duration-300 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRatingSubmit}
                  disabled={submittingRating}
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl transition-all duration-300 text-sm font-bold disabled:opacity-75 shadow-md shadow-amber-500/20 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
                >
                  {submittingRating ? <Spinner size="sm" /> : 'Confirm Rating'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default UserDashboard;
