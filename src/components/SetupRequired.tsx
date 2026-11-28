// Production builds without Supabase settings show this instead of the site
// (never demo data).
export default function SetupRequired() {
  return (
    <div className="min-h-screen bg-ivory-50 grid place-items-center px-6 py-12">
      <div className="max-w-lg w-full card-luxe p-8 sm:p-10 text-center">
        <h1 className="font-serif text-[28px] sm:text-[32px] text-graphite-900 leading-tight tracking-editorial">
          This website isn't connected to its database yet.
        </h1>
        <p className="mt-4 text-[14px] text-graphite-500 leading-relaxed">
          Site owner: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your hosting environment variables, then
          redeploy.
        </p>
      </div>
    </div>
  );
}
