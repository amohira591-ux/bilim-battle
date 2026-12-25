import 'server-only';
import { cache } from 'react';
import { AppError } from './errors';
import { getServiceSupabase, getSessionSupabase, isConfigured } from './supabase/server';

/** Joriy foydalanuvchi profili yoki null. getUser() tokenni Auth serverida tekshiradi. */
export const getProfile = cache(async () => {
  if (!isConfigured()) return null;
  const supabase = await getSessionSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await getServiceSupabase().from('profiles').select('id, display_name, role').eq('id', user.id).maybeSingle();
  return data && { id: data.id, displayName: data.display_name, role: data.role, email: user.email };
});

export async function requireUser() {
  const profile = await getProfile();
  if (!profile) throw new AppError('UNAUTHORIZED');
  return profile;
}

export async function requireAdmin() {
  const profile = await requireUser();
  if (profile.role !== 'admin') throw new AppError('FORBIDDEN');
  return profile;
}
