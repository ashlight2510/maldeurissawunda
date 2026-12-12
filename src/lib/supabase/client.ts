import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from './publicDefaults'

function readUrl() {
  return (
    (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
    (import.meta.env.SUPABASE_URL as string | undefined)?.trim() ||
    PUBLIC_SUPABASE_URL
  )
}

function readAnonKey() {
  return (
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
    (import.meta.env.SUPABASE_ANON_KEY as string | undefined)?.trim() ||
    PUBLIC_SUPABASE_ANON_KEY
  )
}

export function isSupabaseConfigured() {
  const url = readUrl()
  const key = readAnonKey()
  if (!url || !key) return false
  if (/YOUR_PROJECT/i.test(url)) return false
  if (key.length < 20) return false
  try {
    const u = new URL(url)
    return u.protocol === 'https:' || u.hostname === '127.0.0.1'
  } catch {
    return false
  }
}

let cached: SupabaseClient | null | undefined

export function tryCreateClient() {
  if (cached !== undefined) return cached
  if (!isSupabaseConfigured()) {
    cached = null
    return null
  }
  cached = createClient(readUrl(), readAnonKey(), {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
  })
  return cached
}
