import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudio } from '../../contexts/StudioContext';

export default function Footer() {
  const { settings } = useStudio();
  const studio = settings?.business_name || 'Maison Lumière';

  return (
    <footer id="contact" className="relative pt-20 pb-8 overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ivory-50 to-blush-50/70" />
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 -z-10 h-[420px] w-[760px] rounded-full bg-blush-100/35 blur-3xl" />

      <div className="container-prose">
        <div className="grid lg:grid-cols-4 gap-10 lg:gap-14">
          <div className="lg:col-span-2 max-w-md">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-graphite-900 to-graphite-700 text-ivory-50 font-serif text-base italic shadow-soft ring-1 ring-graphite-900/10">
                M
              </span>
              <div className="leading-tight">
                <p className="font-serif text-[22px] text-graphite-900 tracking-editorial">{studio}</p>
                <p className="text-[9.5px] uppercase tracking-[0.36em] text-mauve-400">Makeup Artistry</p>
              </div>
            </div>
            <p className="mt-5 text-graphite-500 text-[13.5px] leading-relaxed max-w-sm">
              A premium makeup atelier for editorial, bridal, and event-ready beauty. Reserve your
              appointment and let us craft a look made entirely for you.
            </p>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.32em] text-mauve-400 font-medium">Studio</p>
            <ul className="mt-5 space-y-3 text-[13.5px] text-graphite-600">
              {settings?.business_address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-3.5 w-3.5 mt-0.5 text-mauve-400 shrink-0" />
                  <span>{settings.business_address}</span>
                </li>
              )}
              {settings?.business_phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-3.5 w-3.5 text-mauve-400" />
                  <a href={`tel:${settings.business_phone}`} className="hover:text-graphite-900 transition">
                    {settings.business_phone}
                  </a>
                </li>
              )}
              {settings?.business_email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-3.5 w-3.5 text-mauve-400" />
                  <a href={`mailto:${settings.business_email}`} className="hover:text-graphite-900 transition">
                    {settings.business_email}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2.5">
                <Instagram className="h-3.5 w-3.5 text-mauve-400" />
                <span>@maisonlumiere.studio</span>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.32em] text-mauve-400 font-medium">Visit</p>
            <ul className="mt-5 space-y-3 text-[13.5px] text-graphite-600">
              <li>Mon – Fri · 9am – 7pm</li>
              <li>Saturday · 8am – 5pm</li>
              <li>Sunday · By appointment</li>
            </ul>
            <Link
              to="/admin"
              className="mt-6 inline-flex items-center text-[10px] uppercase tracking-[0.32em] text-graphite-400 hover:text-graphite-900 transition"
            >
              Studio Login →
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-ivory-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11.5px] text-graphite-400">
          <p>© {new Date().getFullYear()} {studio}. All rights reserved.</p>
          <p className="font-serif italic text-[13px] text-graphite-500">Crafted with care · A beauty atelier.</p>
        </div>
      </div>
    </footer>
  );
}
