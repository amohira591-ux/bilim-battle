import { body, route } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { run } from '@/lib/db';
import { getServiceSupabase } from '@/lib/supabase/server';
import { categorySchema } from '@/lib/validations';

export const PATCH = route(async (request, { id }) => {
  await requireAdmin();
  return run(getServiceSupabase().from('categories').update(await body(request, categorySchema)).eq('id', id).select('id').single());
});

export const DELETE = route(async (_request, { id }) => {
  await requireAdmin();
  return run(getServiceSupabase().from('categories').delete().eq('id', id).select('id').single());
});
