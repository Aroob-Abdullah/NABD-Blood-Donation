/**
 * Reads the environment variables (from frontend/.env, or the hosting settings).
 * Data source switch:
 *   VITE_USE_MOCK=true  -> mock services (browser localStorage, no database)
 *   anything else       -> Supabase services (real database), when the Supabase keys are set
 */
const env = import.meta.env ?? {}

export const SUPABASE_URL = (env.VITE_SUPABASE_URL ?? '').trim()
export const SUPABASE_ANON_KEY = (env.VITE_SUPABASE_ANON_KEY ?? '').trim()

export const isSupabaseConfigured =
  Boolean(SUPABASE_URL && SUPABASE_ANON_KEY) &&
  !SUPABASE_URL.includes('YOUR-PROJECT-ID') &&
  !SUPABASE_ANON_KEY.includes('YOUR-ANON')

// Mock mode is ON only when VITE_USE_MOCK is "true" or the Supabase keys are missing.
export const USE_MOCK =
  String(env.VITE_USE_MOCK ?? '').trim().toLowerCase() === 'true' || !isSupabaseConfigured
