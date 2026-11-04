import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

/** Tracks the Supabase login session. `ready` is true once we know if someone is signed in. */
export function useSession() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(!supabase);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  return { session, ready };
}
