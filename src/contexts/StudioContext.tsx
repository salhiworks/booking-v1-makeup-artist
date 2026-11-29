import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { isMissingTableError, isSupabaseConfigured, supabase } from '../lib/supabase';
import { DEMO_SERVICES, DEMO_SETTINGS } from '../utils/demoData';
import type { BusinessSettings, Service } from '../types/database';

interface StudioContextValue {
  services: Service[];
  activeServices: Service[];
  settings: BusinessSettings | null;
  loading: boolean;
  // Services or settings could not be loaded (never replaced by demo data in production).
  loadFailed: boolean;
  // The tables don't exist: a fresh database without the setup SQL.
  missingTables: boolean;
  refresh: () => Promise<void>;
}

const StudioContext = createContext<StudioContextValue | undefined>(undefined);

export function StudioProvider({ children }: { children: ReactNode }) {
  const [services, setServices] = useState<Service[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [missingTables, setMissingTables] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    setMissingTables(false);
    // Demo mode fallback: skip backend calls and use local sample data so the
    // UI renders normally. Real Supabase logic below is untouched.
    if (!isSupabaseConfigured) {
      setServices(DEMO_SERVICES);
      setSettings(DEMO_SETTINGS);
      setLoading(false);
      return;
    }
    try {
      const [servicesRes, settingsRes] = await Promise.all([
        supabase.from('services').select('*').order('created_at', { ascending: true }),
        supabase.from('business_settings').select('*').limit(1).maybeSingle(),
      ]);
      if (servicesRes.error || settingsRes.error) setLoadFailed(true);
      if (isMissingTableError(servicesRes.error) || isMissingTableError(settingsRes.error)) setMissingTables(true);
      if (servicesRes.data) setServices(servicesRes.data as Service[]);
      if (settingsRes.data) setSettings(settingsRes.data as BusinessSettings);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[Studio] load error', err);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo<StudioContextValue>(
    () => ({
      services,
      activeServices: services.filter((s) => s.is_active),
      settings,
      loading,
      loadFailed,
      missingTables,
      refresh,
    }),
    [services, settings, loading, loadFailed, missingTables, refresh]
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used within StudioProvider');
  return ctx;
}
