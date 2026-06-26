import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { 
  LayoutDashboard, 
  Users, 
  Store, 
  UserCircle, 
  LogOut, 
  Menu, 
  X, 
  Star, 
  ChevronRight,
  Sparkles
} from 'lucide-react';

export const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    if (!user) return [];
    
    if (user.role === 'admin') {
      return [
        { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
        { name: 'User Management', path: '/admin/users', icon: Users },
        { name: 'Store Management', path: '/admin/stores', icon: Store },
        { name: 'Profile Settings', path: '/profile', icon: UserCircle }
      ];
    } else if (user.role === 'owner') {
      return [
        { name: 'Dashboard', path: '/owner', icon: LayoutDashboard },
        { name: 'Profile Settings', path: '/profile', icon: UserCircle }
      ];
    } else {
      return [
        { name: 'Store Directory', path: '/dashboard', icon: Store },
        { name: 'Profile Settings', path: '/profile', icon: UserCircle }
      ];
    }
  };

  const links = getNavLinks();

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

  const roleGlows = {
    admin: 'shadow-rose-500/20',
    owner: 'shadow-orange-500/20',
    user: 'shadow-amber-500/20'
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-stone-50 via-white to-orange-50/30">

      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-stone-50/80 backdrop-blur-xl border-r border-stone-200/60 flex-shrink-0 animate-fade-in">
        {/* Logo Header */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-100/80">
          <div className="flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30 animate-pulse-glow">
            <Star className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h1 className="font-extrabold text-slate-900 leading-tight text-lg tracking-tight">RateStore</h1>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">Platform</span>
          </div>
        </div>

        {/* User Card */}
        <div className="p-4 mx-4 my-5 bg-gradient-to-br from-stone-50 to-orange-50/50 rounded-2xl border border-stone-100/80 hover-card-trigger">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-amber-500/20 flex-shrink-0">
              {user?.name ? user.name.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase() : 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold text-slate-800 truncate leading-snug">{user?.name}</h2>
              <span className={`inline-block px-2.5 py-0.5 mt-1.5 text-[9px] font-bold rounded-full shadow-sm ${roleColors[user?.role] || 'bg-slate-100'} ${roleGlows[user?.role] || ''}`}>
                {roleLabels[user?.role] || user?.role}
              </span>
            </div>
          </div>
        </div>

        {/* Sidebar Links */}
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
          {links.map((link, index) => {
            const Icon = link.icon;
            const active = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                style={{ animationDelay: `${index * 50}ms` }}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 animate-fade-in-up ${
                  active 
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/20 scale-[1.02]' 
                    : 'text-stone-500 hover:bg-orange-50/80 hover:text-orange-700 hover:translate-x-1'
                }`}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${active ? 'drop-shadow-sm' : ''}`} />
                <span>{link.name}</span>
                {active && <ChevronRight className="ml-auto w-4 h-4 animate-fade-in" />}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-100/80">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-sm font-semibold text-rose-500 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all duration-300 group"
          >
            <LogOut className="w-5 h-5 group-hover:rotate-[-12deg] transition-transform duration-300" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      <div className={`fixed inset-0 z-40 md:hidden transition-opacity duration-300 ${mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="fixed inset-0 bg-stone-900/50 backdrop-blur-md" onClick={() => setMobileOpen(false)} />
        <aside className={`fixed top-0 bottom-0 left-0 w-72 bg-stone-50/95 backdrop-blur-xl shadow-2xl flex flex-col z-50 transform transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30">
                <Star className="w-5 h-5 fill-current" />
              </div>
              <div>
                <h1 className="font-extrabold text-slate-900 leading-tight">RateStore</h1>
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">Platform</span>
              </div>
            </div>
            <button onClick={() => setMobileOpen(false)} className="text-slate-400 hover:text-slate-800 transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-4 mx-4 my-4 bg-gradient-to-br from-stone-50 to-orange-50/50 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0">
                {user?.name ? user.name.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase() : 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-slate-800 truncate">{user?.name}</h2>
                <span className={`inline-block px-2.5 py-0.5 mt-1 text-[9px] font-bold rounded-full ${roleColors[user?.role]}`}>
                  {roleLabels[user?.role]}
                </span>
              </div>
            </div>
          </div>

          <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
            {links.map((link) => {
              const Icon = link.icon;
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                    active 
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/20' 
                      : 'text-stone-500 hover:bg-orange-50/80 hover:text-orange-700'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-100">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 text-sm font-semibold text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Navbar */}
        <header className="flex items-center justify-between h-16 px-6 bg-stone-50/70 backdrop-blur-xl border-b border-stone-200/60 flex-shrink-0">
          <button
            onClick={() => setMobileOpen(true)}
            className="text-slate-400 hover:text-amber-600 md:hidden transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="hidden md:flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-medium text-slate-400">Workspace /</span>
            <span className="text-sm font-bold text-slate-800">
              {links.find((l) => l.path === location.pathname)?.name || 'Dashboard'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-bold text-slate-800">{user?.name}</div>
              <div className="text-[11px] text-slate-400">{user?.email}</div>
            </div>
            <button 
              onClick={() => navigate('/profile')}
              className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 cursor-pointer flex items-center justify-center text-orange-600 transition-all duration-300 hover:scale-105 hover:shadow-md hover:shadow-amber-500/10 border border-orange-100/50"
            >
              <UserCircle className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto px-6 py-8">
          <div className="max-w-7xl mx-auto animate-fade-in-up">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
