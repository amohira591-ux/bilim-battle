import { body, route } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { run } from '@/lib/db';
import { getServiceSupabase } from '@/lib/supabase/server';
import { bankQuestionSchema } from '@/lib/validations';
import { toQuestionRow } from '@/services/challenges';

export const PATCH = route(async (request, { id }) => {
  await requireAdmin();
  const v = await body(request, bankQuestionSchema);
  return run(getServiceSupabase().from('questions')
    .update(toQuestionRow(v, { challenge_id: v.challengeId, category_id: v.categoryId, status: v.status })).eq('id', id).select('id').single());
});

export const DELETE = route(async (_request, { id }) => {
  await requireAdmin();
  return run(getServiceSupabase().from('questions').delete().eq('id', id).select('id').single());
});
