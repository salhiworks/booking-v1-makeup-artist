import { AlertTriangle, Database, Key, Terminal } from 'lucide-react';

export default function SetupNotice() {
  return (
    <div className="min-h-screen bg-ivory-50 grid place-items-center px-6 py-12">
      <div className="absolute inset-0 -z-10 bg-radial-blush" />
      <div className="max-w-2xl w-full card-luxe p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-champagne-50 text-mauve-500 px-3 py-1 text-[10px] uppercase tracking-[0.28em] border border-champagne-200">
          <AlertTriangle className="h-3 w-3" />
          Setup Required
        </div>
        <h1 className="mt-5 font-serif text-4xl text-graphite-800 leading-tight">
          Connect Supabase to launch
          <span className="italic text-mauve-400"> the atelier</span>.
        </h1>
        <p className="mt-3 text-graphite-500">
          Your environment variables are missing or still set to placeholder values. Add your real
          Supabase credentials and restart the dev server.
        </p>

        <ol className="mt-8 space-y-5">
          <Step icon={Database} step="1" title="Create a Supabase project">
            Sign in to <a className="text-mauve-500 hover:underline" href="https://supabase.com" target="_blank" rel="noreferrer">supabase.com</a> and create a project.
          </Step>
          <Step icon={Key} step="2" title="Copy your project URL and anon key">
            Settings → API. Paste them into the project's <code className="bg-ivory-100 px-1.5 py-0.5 rounded text-xs">.env</code> file:
            <pre className="mt-3 rounded-xl bg-graphite-900 text-ivory-50 p-4 text-xs overflow-x-auto">
{`VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-PUBLISHABLE-KEY`}
            </pre>
          </Step>
          <Step icon={Terminal} step="3" title="Run the schema and restart">
            Open the Supabase SQL editor and run <code className="bg-ivory-100 px-1.5 py-0.5 rounded text-xs">supabase-schema.sql</code>, then stop and restart <code className="bg-ivory-100 px-1.5 py-0.5 rounded text-xs">npm run dev</code>.
          </Step>
        </ol>

        <p className="mt-8 text-xs text-graphite-400">
          The full setup guide lives in <code className="bg-ivory-100 px-1 py-0.5 rounded">README.md</code>.
        </p>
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
    <li className="flex gap-4">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mauve-50 text-mauve-400 font-medium">
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1">
        <p className="text-[10px] uppercase tracking-[0.24em] text-mauve-400">Step {step}</p>
        <p className="mt-0.5 font-serif text-lg text-graphite-800">{title}</p>
        <div className="mt-1 text-sm text-graphite-600 leading-relaxed">{children}</div>
      </div>
    </li>
  );
}
