import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Menu, X } from 'lucide-react';
import { useStudio } from '../../contexts/StudioContext';

interface NavbarProps {
  onBook: () => void;
}

const links = [
  { id: 'services', label: 'Services' },
  { id: 'about', label: 'Atelier' },
  { id: 'booking', label: 'Booking' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({ onBook }: NavbarProps) {
  const { settings } = useStudio();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const studioName = settings?.business_name || 'Maison Lumière';

  const scrollTo = (id: string) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-ivory-50/85 backdrop-blur-xl border-b border-ivory-200/70'
          : 'bg-transparent'
      }`}
    >
      <div className="container-prose flex items-center justify-between py-3.5">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="relative">
            <span className="absolute -inset-1 rounded-full bg-blush-100/60 blur-md opacity-0 group-hover:opacity-100 transition" />
            <span className="relative grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-graphite-900 to-graphite-700 text-ivory-50 font-serif text-base italic shadow-soft ring-1 ring-graphite-900/10">
              M
            </span>
          </span>
          <span className="hidden sm:flex flex-col leading-tight">
            <span className="font-serif text-[19px] text-graphite-900 tracking-editorial">{studioName}</span>
            <span className="text-[9.5px] uppercase tracking-[0.36em] text-mauve-400 font-medium">
              Makeup Artistry
            </span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 rounded-full border border-ivory-200/70 bg-white/55 backdrop-blur-md px-1.5 py-1 shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset]">
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => scrollTo(l.id)}
              className="relative px-3.5 py-1.5 text-[13px] text-graphite-700 hover:text-graphite-900 transition-colors rounded-full hover:bg-ivory-100/80"
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link
            to="/admin"
            className="text-[10.5px] uppercase tracking-[0.32em] text-graphite-400 hover:text-graphite-700 transition-colors"
          >
            Studio Login
          </Link>
          <button onClick={onBook} className="btn-primary">
            <Calendar className="h-3.5 w-3.5" />
            Book Appointment
          </button>
        </div>

        <button
          aria-label="Open menu"
          onClick={() => setOpen((o) => !o)}
          className="lg:hidden p-2 rounded-full border border-ivory-200 bg-white/80 text-graphite-800"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden bg-ivory-50 border-t border-ivory-200 animate-fade-in">
          <div className="container-prose py-6 flex flex-col gap-3">
            {links.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="text-left text-graphite-800 hover:text-mauve-500 py-2"
              >
                {l.label}
              </button>
            ))}
            <Link to="/admin" className="text-left text-graphite-500 text-sm py-2">
              Studio Login
            </Link>
            <button onClick={onBook} className="btn-primary w-full mt-1">
              <Calendar className="h-3.5 w-3.5" />
              Book Appointment
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
