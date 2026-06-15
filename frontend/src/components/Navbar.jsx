import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';

const sections = [
  { id: 'home', label: 'Home' },
  { id: 'features', label: 'Features' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' }
];

const Navbar = () => {
  const location = useLocation();
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [unreadCount, setUnreadCount] = useState(0);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 30);
      if (location.pathname !== '/') return;

      const sectionPositions = sections.map(section => {
        const el = document.getElementById(section.id);
        return { id: section.id, offset: el ? el.offsetTop : Infinity };
      }).sort((a, b) => a.offset - b.offset);

      const current = sectionPositions.reduce((prev, curr) => {
        if (window.scrollY + 120 >= curr.offset) return curr;
        return prev;
      }, sectionPositions[0]);

      setActiveSection(current?.id || 'home');
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  useEffect(() => {
    const loadUnread = async () => {
      if (!user) return;
      try {
        const res = await API.get('/notifications');
        const unread = res.data.filter((item) => !item.read).length;
        setUnreadCount(unread);
      } catch {
        setUnreadCount(0);
      }
    };
    loadUnread();
  }, [user]);

  const shouldOpaque = isScrolled || location.pathname !== '/';

  return (
    <nav className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${shouldOpaque ? 'bg-slate-950/90 shadow-2xl shadow-slate-950/10 backdrop-blur-xl border-b border-slate-700/50' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="font-semibold text-xl tracking-tight text-white">SmartClass Analytics</Link>
          <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {sections.map((section) => {
              const isActive = activeSection === section.id;
              const baseColor = isActive ? 'text-white' : shouldOpaque ? 'text-slate-300' : 'text-slate-200';
              return (
                <a key={section.id} href={section.id === 'home' ? '/' : `/#${section.id}`} className={`transition ${baseColor} hover:text-white`}>{section.label}</a>
              );
            })}
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link to="/notifications" className="relative inline-flex items-center justify-center rounded-full bg-slate-900/80 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800">
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -right-2 -top-2 inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-semibold text-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>
                <button onClick={handleLogout} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 transition">Logout</button>
              </>
            ) : !loading ? (
              <>
                <Link to="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-white hover:text-indigo-100 transition">Login</Link>
                <Link to="/register" className="rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400 transition">Sign Up</Link>
              </>
            ) : (
              <span className="rounded-full px-4 py-2 text-sm font-semibold text-slate-300">Checking authentication...</span>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
