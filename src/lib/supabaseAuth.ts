import type { Session, User } from '@supabase/supabase-js'
import { tryCreateClient } from './supabase/client'

export type AuthSnapshot = {
  user: User | null
  session: Session | null
}

export function authRedirectTo() {
  const url = new URL(window.location.href)
  url.hash = ''
  url.searchParams.delete('code')
  url.searchParams.delete('error')
  url.searchParams.delete('error_description')
  // Keep friend room deep links after OAuth return.
  return url.toString()
}

export async function getAuthSnapshot(): Promise<AuthSnapshot> {
  const sb = tryCreateClient()
  if (!sb) return { user: null, session: null }
  const { data } = await sb.auth.getSession()
  return { user: data.session?.user ?? null, session: data.session }
}

/** Finish PKCE / magic-link return on the SPA root. */
export async function consumeAuthCallback(): Promise<AuthSnapshot> {
  const sb = tryCreateClient()
  if (!sb) return { user: null, session: null }

  const params = new URLSearchParams(window.location.search)
  const code = params.get('code')
  if (code) {
    const { data, error } = await sb.auth.exchangeCodeForSession(code)
    if (!error && data.session) {
      const clean = new URL(window.location.href)
      clean.searchParams.delete('code')
      clean.searchParams.delete('state')
      clean.hash = ''
      window.history.replaceState({}, '', clean.pathname + clean.search)
      return { user: data.session.user, session: data.session }
    }
  }

  // detectSessionInUrl may already have hydrated the session.
  return getAuthSnapshot()
}

export async function signInWithGoogle() {
  const sb = tryCreateClient()
  if (!sb) throw new Error('supabase_not_configured')
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: authRedirectTo(),
      queryParams: { prompt: 'select_account' },
    },
  })
  if (error) throw error
}

export async function signOutAuth() {
  const sb = tryCreateClient()
  if (!sb) return
  await sb.auth.signOut()
}

export function displayNameFromUser(user: User | null, fallback: string) {
  if (!user) return fallback
  const meta = user.user_metadata ?? {}
  const name =
    (typeof meta.full_name === 'string' && meta.full_name) ||
    (typeof meta.name === 'string' && meta.name) ||
    (typeof meta.user_name === 'string' && meta.user_name) ||
    ''
  const trimmed = name.trim()
  if (trimmed) return trimmed.slice(0, 24)
  const email = user.email?.split('@')[0]
  return (email || fallback).slice(0, 24)
}

export function subscribeAuth(onChange: (snap: AuthSnapshot) => void) {
  const sb = tryCreateClient()
  if (!sb) return () => {}
  const { data } = sb.auth.onAuthStateChange((_event, session) => {
    onChange({ user: session?.user ?? null, session })
  })
  return () => data.subscription.unsubscribe()
}
