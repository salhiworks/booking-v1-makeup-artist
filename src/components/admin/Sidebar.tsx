import { CalendarDays, ChevronRight, Clock, LayoutGrid, Lock, LogOut, Settings, Sparkles, X } from 'lucide-react';
import { NavLink, Link } from 'react-router-dom';
import { useStudio } from '../../contexts/StudioContext';

interface SidebarProps {
  onSignOut: () => void;
  email?: string | null;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

const items = [
  { to: '/admin', label: 'Overview', icon: LayoutGrid, end: true },
  { to: '/admin/appointments', label: 'Appointments', icon: CalendarDays },
  { to: '/admin/services', label: 'Services', icon: Sparkles },
  { to: '/admin/hours', label: 'Business Hours', icon: Clock },
  { to: '/admin/blocked-dates', label: 'Blocked Dates', icon: Lock },
  { to: '/admin/settings', label: 'Business Settings', icon: Settings },
];

export default function Sidebar({ onSignOut, email, isMobileOpen, onCloseMobile }: SidebarProps) {
  const { settings } = useStudio();
  const studio = settings?.business_name || 'Maison Lumière';

  return (
    <>
      {/* mobile backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="lg:hidden fixed inset-0 bg-graphite-900/45 backdrop-blur-sm z-40"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-[260px] bg-white border-r border-ivory-200 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-5 py-4 border-b border-ivory-200 flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2.5" onClick={onCloseMobile}>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-graphite-900 to-graphite-700 text-ivory-50 font-serif text-base italic shadow-soft ring-1 ring-graphite-900/10">
              M
            </span>
            <div className="leading-tight">
              <div className="font-serif text-[16.5px] text-graphite-900 tracking-editorial">{studio}</div>
              <div className="text-[9px] uppercase tracking-[0.36em] text-mauve-400">Studio</div>
            </div>
          </Link>
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-full hover:bg-ivory-100"
            aria-label="Close navigation"
          >
            <X className="h-3.5 w-3.5 text-graphite-500" />
          </button>
        </div>

        <nav className="flex-1 px-2.5 py-4 space-y-0.5 overflow-y-auto">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `group flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] transition-all ${
                  isActive
                    ? 'bg-graphite-900 text-ivory-50 font-medium shadow-soft'
                    : 'text-graphite-600 hover:bg-ivory-100 hover:text-graphite-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`grid h-6 w-6 place-items-center rounded-md transition-colors ${
                      isActive
                        ? 'bg-white/10 text-ivory-50'
                        : 'bg-ivory-100 text-graphite-500 group-hover:bg-white'
                    }`}
                  >
                    <item.icon className="h-3 w-3" />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  <ChevronRight
                    className={`h-3 w-3 transition-transform ${
                      isActive ? 'translate-x-0.5 text-ivory-50/70' : 'text-graphite-300'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-3.5 border-t border-ivory-200 space-y-3">
          {email && (
            <div className="px-2">
              <p className="text-[9px] uppercase tracking-[0.28em] text-graphite-400">Signed in as</p>
              <p className="mt-0.5 text-[13px] text-graphite-800 truncate">{email}</p>
            </div>
          )}
          <Link
            to="/"
            className="block text-center text-[11px] text-graphite-500 hover:text-graphite-900 transition py-1.5"
          >
            View public site →
          </Link>
          <button
            onClick={onSignOut}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-ivory-200 bg-white text-graphite-700 hover:bg-graphite-900 hover:text-ivory-50 hover:border-graphite-900 transition py-2 text-[12.5px] font-medium"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
