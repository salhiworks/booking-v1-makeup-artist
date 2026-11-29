import { ArrowRight, Loader2, Lock, Mail, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IMAGES } from '../../utils/images';

interface LoginProps {
  onSignIn: (email: string, password: string) => Promise<{ error: string | null }>;
  initialError?: string | null;
  loading?: boolean;
}

export default function Login({ onSignIn, initialError, loading }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await onSignIn(email, password);
    if (result.error) setError(result.error);
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.1fr,1fr] bg-ivory-50">
      {/* visual side */}
      <div className="relative hidden lg:block overflow-hidden">
        <img
          src={IMAGES.studio}
          alt="Elegant beauty studio"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-graphite-900/80 via-graphite-900/40 to-transparent" />
        <div className="absolute inset-0 bg-grain opacity-50 mix-blend-overlay" />
        <div className="relative h-full p-10 xl:p-14 flex flex-col justify-between text-ivory-50">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white/12 backdrop-blur font-serif text-base italic ring-1 ring-white/20">M</span>
            <span className="font-serif text-[20px] tracking-editorial">Maison Lumière</span>
          </Link>
          <div className="max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/12 backdrop-blur-md px-3 py-1.5 text-[10px] uppercase tracking-[0.32em] border border-white/15">
              <Sparkles className="h-3 w-3" />
              Studio Dashboard
            </span>
            <h1 className="mt-5 font-serif text-[44px] xl:text-[52px] leading-[1.04] tracking-editorial text-balance">
              Welcome back to the
              <br />
              <span className="italic font-light">atelier</span>.
            </h1>
            <p className="mt-4 text-ivory-50/85 leading-relaxed text-[14.5px] max-w-sm">
              Manage appointments, services, and studio settings — all in one calm, considered place.
            </p>
          </div>
        </div>
      </div>

      {/* form side */}
      <div className="relative grid place-items-center px-6 py-10 lg:py-0">
        <div className="absolute inset-0 -z-10 bg-radial-blush" />
        <div className="absolute inset-0 -z-10 bg-grain opacity-50 mix-blend-multiply" />
        <div className="w-full max-w-[400px]">
          <Link to="/" className="lg:hidden inline-flex items-center gap-2.5 mb-8">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-graphite-900 to-graphite-700 text-ivory-50 font-serif text-base italic shadow-soft ring-1 ring-graphite-900/10">M</span>
            <span className="font-serif text-[20px] text-graphite-900 tracking-editorial">Maison Lumière</span>
          </Link>

          <span className="eyebrow"><Lock className="h-3 w-3" /> Studio Login</span>
          <h2 className="mt-3 font-serif text-[30px] text-graphite-900 leading-tight tracking-editorial">Sign in to your dashboard</h2>
          <p className="mt-2 text-[13.5px] text-graphite-500">Access is restricted to authorized studio team members.</p>

          <form onSubmit={submit} className="mt-7 space-y-3.5">
            <div>
              <label htmlFor="admin-email" className="text-[10px] uppercase tracking-[0.28em] text-mauve-400 font-medium">Email</label>
              <div className="relative mt-1.5">
                <Mail className="absolute top-3 left-3 h-3.5 w-3.5 text-graphite-400" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.com"
                  className="input pl-9"
                />
              </div>
            </div>
            <div>
              <label htmlFor="admin-password" className="text-[10px] uppercase tracking-[0.28em] text-mauve-400 font-medium">Password</label>
              <div className="relative mt-1.5">
                <Lock className="absolute top-3 left-3 h-3.5 w-3.5 text-graphite-400" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input pl-9"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-[13px] px-3.5 py-2.5">
                {error}
              </div>
            )}

            <button type="submit" disabled={submitting || loading} className="btn-primary w-full">
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-[11.5px] text-graphite-400">
            Not a studio team member?{' '}
            <Link to="/" className="text-graphite-900 hover:text-mauve-500 transition">
              Return to the site
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
