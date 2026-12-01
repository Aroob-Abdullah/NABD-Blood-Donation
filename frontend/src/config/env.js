/**
 * Reads the environment variables (from frontend/.env).
 * Data source switch:
 *   VITE_USE_MOCK=true  -> mock services (browser localStorage, no database)
 *   VITE_USE_MOCK=false -> Supabase services (real database)
 */
const env = import.meta.env ?? {}

export const SUPABASE_URL = env.VITE_SUPABASE_URL ?? ''
export const SUPABASE_ANON_KEY = env.VITE_SUPABASE_ANON_KEY ?? ''

export const isSupabaseConfigured =
  Boolean(SUPABASE_URL && SUPABASE_ANON_KEY) &&
  !SUPABASE_URL.includes('YOUR-PROJECT-ID') &&
  !SUPABASE_ANON_KEY.includes('YOUR-ANON')

// Mock mode is ON unless VITE_USE_MOCK is explicitly "false" AND Supabase keys exist.
export const USE_MOCK = String(env.VITE_USE_MOCK ?? 'true') !== 'false' || !isSupabaseConfigured
