import { createBrowserClient } from '@supabase/ssr'

const PLACEHOLDER_URL = 'https://placeholder.supabase.co'
const PLACEHOLDER_KEY = 'placeholder-key-not-configured'

function getConfig() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const rawKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
  const url = rawUrl.startsWith('http') ? rawUrl : PLACEHOLDER_URL
  const key = rawKey.startsWith('your_') || rawKey.length < 10 ? PLACEHOLDER_KEY : rawKey
  return { url, key }
}

export function createClient() {
  const { url, key } = getConfig()
  return createBrowserClient(url, key)
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getConfig()
  return url !== PLACEHOLDER_URL && key !== PLACEHOLDER_KEY
}
