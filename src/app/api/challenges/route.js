import { body, rateLimit, route } from '@/lib/api';
import { requireUser } from '@/lib/auth';
import { run } from '@/lib/db';
import { getServiceSupabase } from '@/lib/supabase/server';
import { hostChallengeSchema } from '@/lib/validations';
import { insertQuestions, makeSlug } from '@/services/challenges';

/** Boshlovchining shaxsiy challenge'i. Ommaga chiqarishni faqat admin hal qiladi. */
export const POST = route(async (request) => {
  const user = await requireUser();
  await rateLimit(`challenge:${user.id}`, 20, 3600);
  const input = await body(request, hostChallengeSchema);
  const db = getServiceSupabase();
  const challenge = await run(db.from('challenges').insert({
    slug: makeSlug(input.title), title: input.title, description: input.description, category_id: input.categoryId,
    difficulty: input.difficulty, art: input.art, created_by: user.id, is_published: false,
  }).select('id').single());
  try {
    const result = await insertQuestions(input.questions, {
      challenge_id: challenge.id, category_id: input.categoryId, status: 'approved', source: input.source, created_by: user.id,
    });
    return { id: challenge.id, ...result };
  } catch (error) {
    await db.from('challenges').delete().eq('id', challenge.id);
    throw error;
  }
});
