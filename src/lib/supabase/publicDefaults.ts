/**
 * Public client defaults for the dedicated maldeurissawunda Supabase project.
 * These are the browser anon credentials (RLS / RPC-only) — not the service role.
 * Env vars still win when set (local .env, App Secrets, host build).
 */
export const PUBLIC_SUPABASE_URL = 'https://aepbywgzftihtnnyybeh.supabase.co'
export const PUBLIC_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFlcGJ5d2d6ZnRpaHRubnl5YmVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwNjE5NjUsImV4cCI6MjExMjYzNzk2NX0.YqIBRdiceUnRYvgIy1uTeLn5tTjzsa4HXet0t8n-qJw'

/** Must be listed on the shared Google OAuth client's Authorized redirect URIs. */
export const GOOGLE_OAUTH_CALLBACK_URI = `${PUBLIC_SUPABASE_URL}/auth/v1/callback`

/**
 * Until this URI is registered in GCP (AhaPop Web / suneung-breaker), Google
 * shows Error 400 redirect_uri_mismatch — not an “already signed in” failure.
 */
export const GOOGLE_REDIRECT_URI_PENDING = false
