import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

const hasValidUrl = Boolean(supabaseUrl && /^https:\/\/[^\s/]+/.test(supabaseUrl))
export const supabaseConfigured = Boolean(hasValidUrl && supabaseAnonKey)

export const supabaseConfigError = supabaseConfigured
  ? null
  : 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to a local .env file before using Supabase features.'

if (supabaseConfigError) {
  console.warn(`[LANDTRUST] ${supabaseConfigError}`)
}

// The client stays null until both public Vite variables are configured so the
// existing localStorage-backed demo remains fully usable during setup.
export const supabase = supabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null
