import { Database, Key, Sparkles, Terminal, X } from 'lucide-react';

interface SetupModalProps {
  onClose: () => void;
}

export default function SetupModal({ onClose }: SetupModalProps) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center px-4 py-6">
      <div className="absolute inset-0 bg-graphite-900/45 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="relative w-full max-w-xl card-luxe-hairline p-7 overflow-y-auto max-h-[90vh] animate-fade-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-ivory-100 text-graphite-500"
          aria-label="Close"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <div className="inline-flex items-center gap-2 rounded-full bg-champagne-50 text-mauve-500 px-3 py-1 text-[10px] uppercase tracking-[0.32em] border border-champagne-200">
          <Sparkles className="h-3 w-3" />
          Connect Supabase
        </div>
        <h2 className="mt-4 font-serif text-[28px] text-graphite-900 leading-tight tracking-editorial">
          Enable real bookings &amp;
          <span className="italic font-light text-mauve-400"> admin data</span>
        </h2>
        <p className="mt-2 text-[13.5px] text-graphite-500">
          The site is running in demo mode. Add your Supabase credentials and the app will
          automatically switch to using your real backend — no code changes needed.
        </p>

        <ol className="mt-6 space-y-4">
          <Step icon={Database} step="1" title="Create a Supabase project">
            Sign in to{' '}
            <a className="text-graphite-900 hover:underline" href="https://supabase.com" target="_blank" rel="noreferrer">
              supabase.com
            </a>{' '}
            and create a new project.
          </Step>
          <Step icon={Key} step="2" title="Copy your project URL and anon key">
            Find them under <span className="text-graphite-900 font-medium">Settings → API</span>, then add them to{' '}
            <code className="bg-ivory-100 px-1.5 py-0.5 rounded text-[11.5px]">.env</code> in the project root:
            <pre className="mt-2.5 rounded-xl bg-graphite-900 text-ivory-50 p-3.5 text-[11.5px] overflow-x-auto font-mono">
{`VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-PUBLISHABLE-KEY`}
            </pre>
          </Step>
          <Step icon={Terminal} step="3" title="Run the schema and restart">
            Open the Supabase SQL editor and run{' '}
            <code className="bg-ivory-100 px-1.5 py-0.5 rounded text-[11.5px]">supabase-schema.sql</code>, then stop and
            restart <code className="bg-ivory-100 px-1.5 py-0.5 rounded text-[11.5px]">npm run dev</code>. The app will
            continue using Supabase from there.
          </Step>
        </ol>

        <p className="mt-6 text-[11.5px] text-graphite-400">
          Full instructions also live in <code className="bg-ivory-100 px-1 py-0.5 rounded">README.md</code>.
        </p>

        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="btn-primary">
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

function Step({
  icon: Icon,
  step,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  step: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-3.5">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-graphite-900 text-ivory-50 font-medium">
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] uppercase tracking-[0.28em] text-mauve-400">Step {step}</p>
        <p className="mt-0.5 font-serif text-[17px] text-graphite-900 tracking-editorial">{title}</p>
        <div className="mt-1 text-[13px] text-graphite-600 leading-relaxed">{children}</div>
      </div>
    </li>
  );
}
