import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { showToast } from '../components/Toast';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  UserPlus, 
  SlidersHorizontal, 
  ChevronLeft, 
  ChevronRight, 
  Eye, 
  X, 
  CheckCircle, 
  XCircle,
  UserCheck,
  Sparkles
} from 'lucide-react';
import Spinner, { FullPageSpinner } from '../components/Spinner';

export const AdminUsers = () => {
  const navigate = useNavigate();
  
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Query params
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('DESC');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Creation modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [newUserRole, setNewUserRole] = useState('user');
  
  const [submittingUser, setSubmittingUser] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Real-time validations
  const passwordCriteria = {
    length: password.length >= 8 && password.length <= 16,
    uppercase: /[A-Z]/.test(password),
    specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password)
  };

  const nameCriteria = {
    length: name.length >= 2
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/users', {
        params: {
          search,
          role,
          sortBy,
          order,
          page,
          limit: 10
        }
      });
      setUsers(response.data.users);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching users:', error);
      showToast('Failed to load user list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, role, sortBy, order]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const validateForm = () => {
    const newErrors = {};

    if (!name) {
      newErrors.name = 'Name is required';
    } else if (name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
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
      newErrors.address = 'Address cannot exceed 400 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Run validation on inputs once touched
  useEffect(() => {
    if (Object.keys(touched).length > 0) {
      validateForm();
    }
  }, [name, email, password, address]);

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateForm();
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true, address: true });

    if (!validateForm()) {
      showToast('Please correct validation errors first.', 'error');
      return;
    }

    setSubmittingUser(true);
    try {
      await api.post('/users', {
        name,
        email,
        password,
        address,
        role: newUserRole
      });
      showToast('User profile created successfully!', 'success');
      
      // Reset form states
      setName('');
      setEmail('');
      setPassword('');
      setAddress('');
      setNewUserRole('user');
      setTouched({});
      setModalOpen(false);
      
      // Refresh listing
      fetchUsers();
    } catch (error) {
      console.error('Error creating user:', error);
      showToast(error.response?.data?.message || 'Failed to create user.', 'error');
      if (error.response?.data?.errors) {
        const backendErrors = {};
        error.response.data.errors.forEach(err => {
          backendErrors[err.field] = err.message;
        });
        setErrors(backendErrors);
      }
    } finally {
      setSubmittingUser(false);
    }
  };

  const roleLabels = {
    admin: 'System Admin',
    owner: 'Store Owner',
    user: 'Normal User'
  };

  const roleColors = {
    admin: 'bg-gradient-to-r from-rose-500 to-pink-500 text-white',
    owner: 'bg-gradient-to-r from-orange-500 to-rose-500 text-white',
    user: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
  };

  const CriteriaItem = ({ met, text }) => (
    <div className="flex items-center gap-1 transition-all duration-300">
      {met ? (
        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
      ) : (
        <XCircle className="w-3.5 h-3.5 text-stone-300" />
      )}
      <span className={`transition-colors duration-300 ${met ? 'text-emerald-700 font-medium' : 'text-stone-400'}`}>
        {text}
      </span>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in-up">
          <div>
            <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight flex items-center gap-2">
              <Sparkles className="w-7 h-7 text-amber-500" />
              User Management
            </h1>
            <p className="text-stone-500 mt-1">Manage system logins, registration credentials, and access permissions</p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-xl shadow-lg shadow-amber-500/20 transition-all duration-300 self-start sm:self-center hover:scale-[1.03] active:scale-[0.97]"
          >
            <UserPlus className="w-4.5 h-4.5" />
            Add User Profile
          </button>
        </div>

        {/* Filter Controls */}
        <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-stone-200/60 shadow-sm flex flex-col lg:flex-row gap-4 items-center justify-between animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-96">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name, email, or address..."
              className="w-full pl-10 pr-24 py-2.5 border border-stone-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-400 transition-all duration-300 bg-white"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg text-xs font-bold hover:from-amber-600 hover:to-orange-600 transition-all duration-300"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap gap-3 items-center w-full lg:w-auto">
            <div className="flex items-center gap-2 text-stone-500 text-sm font-medium">
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters:</span>
            </div>
            
            {/* Filter by role */}
            <select
              value={role}
              onChange={(e) => { setRole(e.target.value); setPage(1); }}
              className="px-3 py-2 border border-stone-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all duration-300 bg-white cursor-pointer"
            >
              <option value="">All Roles</option>
              <option value="admin">Administrators</option>
              <option value="owner">Store Owners</option>
              <option value="user">Normal Users</option>
            </select>

            {/* Sort field */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-stone-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all duration-300 bg-white cursor-pointer"
            >
              <option value="name">Name</option>
              <option value="email">Email</option>
              <option value="role">Role</option>
              <option value="createdAt">Date Created</option>
            </select>

            {/* Sort order */}
            <select
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="px-3 py-2 border border-stone-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all duration-300 bg-white cursor-pointer"
            >
              <option value="ASC">Ascending</option>
              <option value="DESC">Descending</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        {loading ? (
          <FullPageSpinner />
        ) : (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-stone-200/60 overflow-hidden shadow-sm animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-stone-50 to-orange-50/20 text-stone-400 uppercase text-[10px] font-bold tracking-wider border-b border-stone-100">
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Address</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-10 text-stone-400">
                        No user profiles found.
                      </td>
                    </tr>
                  ) : (
                    users.map((profile, index) => (
                      <tr key={profile.id} className="hover:bg-orange-50/30 transition-colors duration-300">
                        <td className="px-6 py-4 font-bold text-stone-800 truncate max-w-[200px]">{profile.name}</td>
                        <td className="px-6 py-4 text-stone-500 truncate max-w-[200px]">{profile.email}</td>
                        <td className="px-6 py-4 text-stone-500 truncate max-w-[250px]">{profile.address}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-block px-2.5 py-1 text-[10px] font-bold rounded-full shadow-sm ${roleColors[profile.role]}`}>
                            {roleLabels[profile.role]}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => navigate(`/admin/users/${profile.id}`)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-orange-50 border border-orange-100/80 text-orange-600 hover:bg-orange-100 hover:shadow-md hover:shadow-amber-500/10 text-xs font-bold rounded-xl transition-all duration-300 hover:scale-[1.03]"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination footer */}
            {users.length > 0 && (
              <div className="flex items-center justify-between border-t border-stone-100 px-6 py-4 bg-gradient-to-r from-stone-50 to-orange-50/20">
                <span className="text-sm text-stone-500 font-medium">
                  Page {page} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(p => Math.max(p - 1, 1))}
                    className="p-2 border border-stone-200/80 rounded-xl bg-white text-stone-600 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200 disabled:opacity-50 transition-all duration-300"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                    className="p-2 border border-stone-200/80 rounded-xl bg-white text-stone-600 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200 disabled:opacity-50 transition-all duration-300"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal Form for Creating User */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-md p-4 animate-fade-in">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl shadow-amber-950/10 border border-stone-200/60 overflow-hidden animate-scale-in">
              <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-gradient-to-r from-stone-50 to-orange-50/30">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 rounded-lg flex items-center justify-center text-white shadow-md shadow-amber-500/20">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-stone-800 text-lg">Add New User Profile</h3>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="text-stone-400 hover:text-stone-600 hover:rotate-90 transition-all duration-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateUser}>
                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                  {/* Name input */}
                  <div>
                    <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onBlur={() => handleBlur('name')}
                      className={`block w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all duration-300 text-sm ${
                        touched.name && errors.name ? 'border-rose-500 focus:ring-rose-500/40' : 'border-stone-200'
                      }`}
                      placeholder="e.g. John Doe"
                    />
                    
                    {/* Live Validation Banner */}
                    <div className="flex items-center gap-1.5 mt-1.5 text-[11px]">
                      <CriteriaItem met={nameCriteria.length} text={`Name must be at least 2 characters (Current: ${name.length})`} />
                    </div>
                  </div>

                  {/* Email & Role inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => handleBlur('email')}
                        className={`block w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all duration-300 text-sm ${
                          touched.email && errors.email ? 'border-rose-500 focus:ring-rose-500/40' : 'border-stone-200'
                        }`}
                        placeholder="e.g. user@store.com"
                      />
                      {touched.email && errors.email && (
                        <p className="mt-1 text-xs text-rose-500 font-medium animate-fade-in">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                        Account Role
                      </label>
                      <select
                        value={newUserRole}
                        onChange={(e) => setNewUserRole(e.target.value)}
                        className="block w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all duration-300 text-sm bg-white cursor-pointer"
                      >
                        <option value="user">Normal User</option>
                        <option value="owner">Store Owner</option>
                        <option value="admin">System Administrator</option>
                      </select>
                    </div>
                  </div>

                  {/* Password Input */}
                  <div>
                    <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                      Password (8 - 16 chars)
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={() => handleBlur('password')}
                      className={`block w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all duration-300 text-sm ${
                        touched.password && errors.password ? 'border-rose-500 focus:ring-rose-500/40' : 'border-stone-200'
                      }`}
                      placeholder="8 to 16 characters"
                    />

                    {/* Password Requirements List */}
                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px]">
                      <CriteriaItem met={passwordCriteria.length} text="8-16 characters" />
                      <CriteriaItem met={passwordCriteria.uppercase} text="1+ Uppercase" />
                      <CriteriaItem met={passwordCriteria.specialChar} text="1+ Special" />
                    </div>
                  </div>

                  {/* Address input */}
                  <div>
                    <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                      Physical Address (Max 400 chars)
                    </label>
                    <textarea
                      required
                      rows="3"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      onBlur={() => handleBlur('address')}
                      className={`block w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all duration-300 text-sm ${
                        touched.address && errors.address ? 'border-rose-500 focus:ring-rose-500/40' : 'border-stone-200'
                      }`}
                      placeholder="Enter user's address"
                    />
                    <div className="flex justify-between items-center text-[10px] text-stone-400 mt-1">
                      <span>{touched.address && errors.address ? <span className="text-rose-500 font-medium animate-fade-in">{errors.address}</span> : ''}</span>
                      <span>{address.length}/400 characters</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 px-6 py-4 border-t border-stone-100 bg-gradient-to-r from-stone-50 to-orange-50/30 justify-end">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 border border-stone-200 rounded-xl text-stone-700 hover:bg-stone-100 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 text-sm font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingUser}
                    className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl transition-all duration-300 text-sm font-bold disabled:opacity-75 shadow-md shadow-amber-500/20 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {submittingUser ? <Spinner size="sm" /> : 'Create User'}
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

export default AdminUsers;
