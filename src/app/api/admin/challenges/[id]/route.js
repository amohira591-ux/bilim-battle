import { body, route } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { run } from '@/lib/db';
import { getServiceSupabase } from '@/lib/supabase/server';
import { challengeSchema } from '@/lib/validations';

export const PATCH = route(async (request, { id }) => {
  await requireAdmin();
  const v = await body(request, challengeSchema);
  return run(getServiceSupabase().from('challenges').update({
    title: v.title, description: v.description, category_id: v.categoryId, difficulty: v.difficulty, art: v.art, is_published: v.isPublished,
  }).eq('id', id).select('id').single());
});

export const DELETE = route(async (_request, { id }) => {
  await requireAdmin();
  return run(getServiceSupabase().from('challenges').delete().eq('id', id).select('id').single());
});
