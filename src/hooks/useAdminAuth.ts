import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Session, User } from '@supabase/supabase-js';

interface AdminAuthState {
  loading: boolean;
  session: Session | null;
  user: User | null;
  isAdmin: boolean;
  authError: string | null;
}

export function useAdminAuth() {
  const [state, setState] = useState<AdminAuthState>({
    loading: true,
    session: null,
    user: null,
    isAdmin: false,
    authError: null,
  });
  const mountedRef = useRef(true);

  const checkAdminAccess = useCallback(async (session: Session | null) => {
    try {
      if (!session) {
        if (!mountedRef.current) return;
        setState({
          loading: false,
          session: null,
          user: null,
          isAdmin: false,
          authError: null,
        });
        return;
      }

      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user ?? null;

      if (!user) {
        if (!mountedRef.current) return;
        setState({
          loading: false,
          session,
          user: null,
          isAdmin: false,
          authError: null,
        });
        return;
      }

      const { data: adminRow, error } = await supabase
        .from('admin_users')
        .select('id, user_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!mountedRef.current) return;

      if (error) {
        // do not sign out — temporary errors should not destroy the session
        setState({
          loading: false,
          session,
          user,
          isAdmin: false,
          authError: 'We could not verify your admin access right now. Please try again.',
        });
        return;
      }

      setState({
        loading: false,
        session,
        user,
        isAdmin: !!adminRow,
        authError: null,
      });
    } catch (err) {
      if (!mountedRef.current) return;
      setState((prev) => ({ ...prev, loading: false, authError: 'Unexpected error verifying admin access.' }));
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    let isFirst = true;

    const init = async () => {
      const { data } = await supabase.auth.getSession();
      await checkAdminAccess(data.session ?? null);
    };
    init();

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      // On initial mount we may receive an INITIAL_SESSION event right away;
      // only re-run admin check for real changes after first init.
      if (isFirst && event === 'INITIAL_SESSION') {
        isFirst = false;
        return;
      }
      isFirst = false;
      if (event === 'SIGNED_OUT') {
        setState({
          loading: false,
          session: null,
          user: null,
          isAdmin: false,
          authError: null,
        });
        return;
      }
      // For SIGNED_IN, TOKEN_REFRESHED, USER_UPDATED — re-check
      setState((prev) => ({ ...prev, loading: true }));
      checkAdminAccess(session);
    });

    return () => {
      mountedRef.current = false;
      sub.subscription.unsubscribe();
    };
  }, [checkAdminAccess]);

  const signIn = useCallback(async (email: string, password: string) => {
    setState((prev) => ({ ...prev, loading: true, authError: null }));
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setState((prev) => ({ ...prev, loading: false, authError: error.message }));
      return { error: error.message };
    }
    await checkAdminAccess(data.session);
    return { error: null };
  }, [checkAdminAccess]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  return { ...state, signIn, signOut };
}
