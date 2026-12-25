import { body, route } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { run } from '@/lib/db';
import { getServiceSupabase } from '@/lib/supabase/server';
import { bulkQuestionsSchema, saveQuestionsSchema } from '@/lib/validations';
import { insertQuestions } from '@/services/challenges';

export const POST = route(async (request) => {
  const admin = await requireAdmin();
  const v = await body(request, saveQuestionsSchema);
  return insertQuestions(v.questions, { challenge_id: v.challengeId, category_id: v.categoryId, status: v.status, source: v.source, created_by: admin.id });
});

export const PATCH = route(async (request) => {
  await requireAdmin();
  const { ids, action } = await body(request, bulkQuestionsSchema);
  const table = getServiceSupabase().from('questions');
  const query = action === 'delete' ? table.delete() : table.update({ status: action === 'approve' ? 'approved' : 'draft' });
  const rows = await run(query.in('id', ids).select('id'));
  return { count: rows.length };
});
