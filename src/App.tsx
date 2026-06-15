import { Route, Routes } from 'react-router-dom';
import PublicPage from './pages/PublicPage';
import AdminPage from './pages/AdminPage';
import { StudioProvider } from './contexts/StudioContext';
import { isSupabaseConfigured } from './lib/supabase';
import DemoBanner from './components/DemoBanner';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <StudioProvider>
        <Routes>
          <Route path="/" element={<PublicPage />} />
          <Route path="/admin/*" element={<AdminPage />} />
        </Routes>
        {!isSupabaseConfigured && <DemoBanner />}
      </StudioProvider>
    </ErrorBoundary>
  );
}
