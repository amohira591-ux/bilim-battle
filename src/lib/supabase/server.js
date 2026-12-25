import 'server-only';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';

export const isConfigured = () => Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);

/** Foydalanuvchi sessiyasi bilan ishlaydigan mijoz (RLS amal qiladi) */
export async function getSessionSupabase() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Component ichida cookie yozib bo'lmaydi; yangilashni proxy.js bajaradi
        }
      },
    },
  });
}

let service;
/** service_role mijozi: RLS'ni chetlab o'tadi. Faqat ruxsat tekshirilgandan keyin ishlating. */
export function getServiceSupabase() {
  if (!isConfigured()) throw new Error('SUPABASE_NOT_CONFIGURED');
  service ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return service;
}
