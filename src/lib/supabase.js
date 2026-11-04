import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** False until both values are set in .env, so the app can still run in demo mode. */
export const isConfigured = Boolean(url && key);

// The anon key is meant to be public. Row Level Security (see supabase/schema.sql)
// is what keeps each user's data private.
export const supabase = isConfigured ? createClient(url, key) : null;
