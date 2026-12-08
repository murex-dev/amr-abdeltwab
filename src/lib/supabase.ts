import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/// Supabase configuration — values come ONLY from Vite env vars:
///
///   VITE_SUPABASE_URL=https://<ref>.supabase.co
///   VITE_SUPABASE_ANON_KEY=<publishable key>
///
/// Locally: .env (never committed). CI: GitHub Secrets with the same names.
/// The service_role key must NEVER appear in this app.
///
/// When the values are missing the app shows the setup screen
/// instead of crashing (see App.tsx).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isConfigured
  ? createClient(url!, anonKey!)
  : null;

/** Safe accessor: returns null when Supabase is not configured. */
export function getSupabase(): SupabaseClient | null {
  return supabase;
}
