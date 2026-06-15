import { Loader2, ShieldAlert } from 'lucide-react';
import { Link, Route, Routes } from 'react-router-dom';
import AdminLayout from '../components/admin/Layout';
import Login from '../components/admin/Login';
import Overview from '../components/admin/pages/Overview';
import Appointments from '../components/admin/pages/Appointments';
import ServicesAdmin from '../components/admin/pages/Services';
import BusinessHoursPage from '../components/admin/pages/BusinessHours';
import BlockedDatesPage from '../components/admin/pages/BlockedDates';
import BusinessSettingsPage from '../components/admin/pages/BusinessSettings';
import { useAdminAuth } from '../hooks/useAdminAuth';

export default function AdminPage() {
  const { loading, session, user, isAdmin, authError, signIn, signOut } = useAdminAuth();

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-ivory-50 relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-radial-blush" />
        <div className="text-center">
          <Loader2 className="h-5 w-5 animate-spin mx-auto text-graphite-900" />
          <p className="mt-4 text-[10.5px] uppercase tracking-[0.32em] text-mauve-400">
            Verifying access...
          </p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Login onSignIn={signIn} initialError={authError} />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen grid place-items-center bg-ivory-50 px-6 relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-radial-blush" />
        <div className="absolute inset-0 -z-10 bg-grain opacity-40 mix-blend-multiply" />
        <div className="max-w-md w-full text-center card-luxe p-9">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-rose-50 text-rose-500 mx-auto ring-1 ring-rose-100">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h1 className="mt-5 font-serif text-[28px] text-graphite-900 tracking-editorial">Not authorized</h1>
          <p className="mt-2 text-[13.5px] text-graphite-500">
            {authError ?? 'You are signed in, but you are not authorized as an admin.'}
          </p>
          <p className="mt-2 text-[11.5px] text-graphite-400">Signed in as {user?.email}</p>
          <div className="mt-6 flex flex-col sm:flex-row gap-2.5 justify-center">
            <button onClick={signOut} className="btn-primary">
              Sign out
            </button>
            <Link to="/" className="btn-ghost">
              Return to site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<AdminLayout onSignOut={signOut} email={user?.email} />}>
        <Route index element={<Overview />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="services" element={<ServicesAdmin />} />
        <Route path="hours" element={<BusinessHoursPage />} />
        <Route path="blocked-dates" element={<BlockedDatesPage />} />
        <Route path="settings" element={<BusinessSettingsPage />} />
      </Route>
    </Routes>
  );
}
