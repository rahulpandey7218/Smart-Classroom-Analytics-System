import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import { Home, LogOut, Menu, User } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { moduleGroups } from '../data/academicIntelligence';
import { iconMap } from './icons';
import { normalizeRole } from '../constants/roles';

const navLinkClass = ({ isActive }) => clsx(
  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
  isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-950'
);

const AppShell = () => {
  const { logout, user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentRole = normalizeRole(user?.role);
  const visibleModuleGroups = moduleGroups
    .map((group) => ({
      ...group,
      modules: group.modules.filter((module) => module.allowedRoles?.includes(currentRole)),
    }))
    .filter((group) => group.modules.length > 0);

  return (
    <div className="min-h-screen bg-slate-50 text-gray-950">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <Link to="/dashboard" className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-blue-600">
              <Home className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-gray-950">Smart Classroom Analytics</p>
              <p className="hidden text-xs text-gray-500 sm:block">AI-Powered Academic Intelligence Platform</p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <NavLink
              to="/profile"
              className={({ isActive }) => clsx(
                'hidden items-center gap-2 rounded-md px-3 py-2 text-sm font-medium sm:flex',
                isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              <User className="h-4 w-4" />
              Profile
            </NavLink>
            <button
              type="button"
              onClick={logout}
              className="hidden items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 sm:flex"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((value) => !value)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-gray-200 text-gray-700 sm:hidden"
              aria-label="Toggle navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="border-t border-gray-100 px-4 py-2 sm:hidden">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {visibleModuleGroups.flatMap((group) => group.modules).map((module) => (
              <NavLink
                key={module.route}
                to={module.route}
                className={({ isActive }) => clsx(
                  'whitespace-nowrap rounded-md px-3 py-2 text-xs font-medium',
                  isActive ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
                )}
              >
                {module.title}
              </NavLink>
            ))}
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className={clsx(
          'fixed inset-y-16 left-0 z-30 w-72 overflow-y-auto border-r border-gray-200 bg-white p-4 transition-transform sm:sticky sm:top-16 sm:block sm:h-[calc(100vh-4rem)] sm:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}>
          <nav className="space-y-6">
            {visibleModuleGroups.map((group) => (
              <div key={group.label}>
                <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {group.modules.map((module) => {
                    const Icon = iconMap[module.icon] || iconMap.LayoutDashboard;
                    return (
                      <NavLink
                        key={module.route}
                        to={module.route}
                        className={navLinkClass}
                        onClick={() => setMobileOpen(false)}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{module.title}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {mobileOpen && (
          <button
            type="button"
            className="fixed inset-0 z-20 bg-gray-950/20 sm:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          />
        )}

        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <Outlet key={location.pathname} />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppShell;
