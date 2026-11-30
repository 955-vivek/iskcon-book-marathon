import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase.js';
import { checkIsAdmin, signInAdmin, signOutAdmin } from '../services/adminService.js';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  // checking | admin | not-admin | error | none
  const [adminState, setAdminState] = useState('checking');

  // Step 1: find out whether someone is signed in, and keep listening.
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setSessionLoaded(true);
      return undefined;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionLoaded(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Step 2: if someone is signed in, check that they are an admin.
  const userId = session?.user?.id ?? null;

  useEffect(() => {
    if (!sessionLoaded) return undefined;

    if (!userId) {
      setAdminState('none');
      return undefined;
    }

    let cancelled = false;
    setAdminState('checking');

    checkIsAdmin(userId)
      .then((isAdmin) => {
        if (!cancelled) setAdminState(isAdmin ? 'admin' : 'not-admin');
      })
      .catch((error) => {
        console.error('Admin check failed:', error);
        if (!cancelled) setAdminState('error');
      });

    return () => {
      cancelled = true;
    };
  }, [sessionLoaded, userId]);

  let status;
  if (!sessionLoaded || adminState === 'checking') status = 'loading';
  else if (adminState === 'none') status = 'signed-out';
  else status = adminState; // admin | not-admin | error

  const value = {
    status, // loading | signed-out | admin | not-admin | error
    user: session?.user ?? null,
    signIn: signInAdmin,
    signOut: signOutAdmin,
  };

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider.');
  }
  return context;
}