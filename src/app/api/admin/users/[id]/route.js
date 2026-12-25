import { z } from 'zod';
import { body, route } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { run } from '@/lib/db';
import { AppError } from '@/lib/errors';
import { getServiceSupabase } from '@/lib/supabase/server';

export const PATCH = route(async (request, { id }) => {
  const admin = await requireAdmin();
  // Oxirgi admin o'zini tasodifan huquqdan mahrum qilmasligi uchun
  if (admin.id === id) throw new AppError('BAD_ACTION', "O'z rolingizni o'zgartira olmaysiz.");
  const { role } = await body(request, z.object({ role: z.enum(['host', 'admin']) }));
  return run(getServiceSupabase().from('profiles').update({ role }).eq('id', id).select('id').single());
});
