import { Menu } from 'lucide-react';
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

interface AdminLayoutProps {
  onSignOut: () => void;
  email?: string | null;
}

export default function AdminLayout({ onSignOut, email }: AdminLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ivory-50 flex">
      <Sidebar
        onSignOut={onSignOut}
        email={email}
        isMobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 bg-ivory-50/90 backdrop-blur border-b border-ivory-200 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="grid h-9 w-9 place-items-center rounded-full bg-white border border-ivory-200 text-graphite-700 hover:border-graphite-300 transition"
            aria-label="Open navigation"
          >
            <Menu className="h-3.5 w-3.5" />
          </button>
          <p className="font-serif text-[17px] text-graphite-900 tracking-editorial">Studio Dashboard</p>
        </header>
        <main className="flex-1 px-4 lg:px-8 py-6 lg:py-8 overflow-x-hidden">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
