import { body, route } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { run } from '@/lib/db';
import { getServiceSupabase } from '@/lib/supabase/server';
import { challengeSchema } from '@/lib/validations';
import { makeSlug } from '@/services/challenges';

export const POST = route(async (request) => {
  const admin = await requireAdmin();
  const v = await body(request, challengeSchema);
  return run(getServiceSupabase().from('challenges').insert({
    slug: makeSlug(v.title), title: v.title, description: v.description, category_id: v.categoryId,
    difficulty: v.difficulty, art: v.art, is_published: v.isPublished, created_by: admin.id,
  }).select('id').single());
});
