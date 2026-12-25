'use client';
import { createBrowserClient } from '@supabase/ssr';

let client;
/** Brauzer uchun yagona Supabase mijozi (Auth va Realtime) */
export function getBrowserSupabase() {
  client ??= createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return client;
}
