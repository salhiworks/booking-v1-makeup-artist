import { ChevronUp, Settings2, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import SetupModal from './SetupModal';

export default function DemoBanner() {
  const [open, setOpen] = useState(true);
  const [setupOpen, setSetupOpen] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem('demo-banner-dismissed');
    if (dismissed === '1') setOpen(false);
  }, []);

  const dismiss = () => {
    setOpen(false);
    try {
      sessionStorage.setItem('demo-banner-dismissed', '1');
    } catch {
      /* ignore storage errors */
    }
  };

  return (
    <>
      {/* expanded card */}
      <div
        className={`fixed bottom-5 right-5 z-[70] max-w-[340px] transition-all duration-300 ${
          open ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
      >
        <div className="relative rounded-2xl bg-white/95 backdrop-blur-xl border border-ivory-200/80 shadow-card overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-mauve-300 to-transparent" />
          <div className="p-4 pr-9">
            <button
              onClick={dismiss}
              className="absolute top-3 right-3 p-1.5 rounded-full text-graphite-400 hover:text-graphite-900 hover:bg-ivory-100 transition"
              aria-label="Dismiss"
            >
              <X className="h-3 w-3" />
            </button>
            <div className="flex items-start gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blush-100 to-champagne-50 text-mauve-500 border border-blush-100 ring-1 ring-white">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.28em] text-mauve-400 font-medium">Demo mode</p>
                <p className="mt-1 font-serif text-[16px] text-graphite-900 leading-tight tracking-editorial">
                  Supabase isn't connected yet
                </p>
                <p className="mt-1.5 text-[12px] text-graphite-500 leading-relaxed">
                  You're browsing with sample data. Add your{' '}
                  <code className="bg-ivory-100 px-1 py-0.5 rounded text-[10.5px]">VITE_SUPABASE_URL</code> and{' '}
                  <code className="bg-ivory-100 px-1 py-0.5 rounded text-[10.5px]">VITE_SUPABASE_ANON_KEY</code>{' '}
                  and the app will switch to real data automatically.
                </p>
                <button
                  onClick={() => setSetupOpen(true)}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-graphite-900 hover:bg-graphite-700 text-ivory-50 text-[11.5px] font-medium px-3 py-1.5 transition"
                >
                  <Settings2 className="h-3 w-3" />
                  How to connect
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* collapsed pill */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-[70] inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-xl border border-ivory-200/80 shadow-soft px-3.5 py-1.5 text-[11.5px] font-medium text-graphite-900 hover:bg-white hover:-translate-y-0.5 transition"
        >
          <Sparkles className="h-3 w-3 text-mauve-400" />
          Demo mode
          <ChevronUp className="h-3 w-3" />
        </button>
      )}

      {setupOpen && <SetupModal onClose={() => setSetupOpen(false)} />}
    </>
  );
}
