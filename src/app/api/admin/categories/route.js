import { body, route } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { run } from '@/lib/db';
import { getServiceSupabase } from '@/lib/supabase/server';
import { categorySchema } from '@/lib/validations';
import { makeSlug } from '@/services/challenges';

export const POST = route(async (request) => {
  await requireAdmin();
  const v = await body(request, categorySchema);
  return run(getServiceSupabase().from('categories').insert({ ...v, slug: makeSlug(v.name) }).select('id').single());
});
