import { route } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { questionBank } from '@/services/admin';

/** Joriy filtr bo'yicha barcha savollarni JSON fayl sifatida beradi */
export const GET = route(async (request) => {
  await requireAdmin();
  const filters = Object.fromEntries(new URL(request.url).searchParams);
  const questions = [];
  for (let page = 0; ; page++) {
    const { rows } = await questionBank({ ...filters, page, all: true });
    questions.push(...rows.map(({ question, options, correctAnswer, explanation, difficulty, category, challenge, status }) =>
      ({ question, options, correctAnswer, explanation, difficulty, category, challenge, status })));
    if (rows.length < 1000) break;
  }
  return new Response(JSON.stringify({ questions }, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': 'attachment; filename="bilim-battle-savollar.json"' },
  });
});
