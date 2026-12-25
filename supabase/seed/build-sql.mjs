// seed.sql faylini src/data dan yaratadi (Supabase SQL Editor orqali seed qilish uchun).
import { writeFileSync } from 'node:fs';
import { seedCategories, seedChallenges } from '../../src/data/index.js';

const s = (v) => `'${String(v).replaceAll("'", "''")}'`;
const out = ['-- Avtomatik yaratilgan: npm run seed:sql. Qayta ishga tushirish xavfsiz.', 'begin;'];

out.push('insert into public.categories (slug, name, icon, color) values',
  seedCategories.map((c) => `  (${s(c.slug)}, ${s(c.name)}, ${s(c.icon)}, ${s(c.color)})`).join(',\n'),
  'on conflict (slug) do nothing;');
for (const c of seedChallenges) {
  out.push(`\n-- ${c.title}`,
    'insert into public.challenges (slug, title, description, art, difficulty, is_published, category_id)',
    `select ${s(c.slug)}, ${s(c.title)}, ${s(c.description)}, ${s(c.art)}, 'mixed', true, id from public.categories where slug = ${s(c.category.slug)}`,
    'on conflict (slug) do nothing;',
    'insert into public.questions (seed_key, challenge_id, category_id, question, options, correct_answer, explanation, difficulty, status, source)',
    "select v.k, c.id, c.category_id, v.q, v.o::jsonb, v.a, v.e, v.d, 'approved', 'seed'",
    'from public.challenges c cross join (values',
    c.questions.map((q) => `  (${s(q.seedKey)}, ${s(q.question)}, ${s(JSON.stringify(q.options))}, ${q.correctAnswer}, ${s(q.explanation)}, ${s(q.difficulty)})`).join(',\n'),
    `) as v (k, q, o, a, e, d) where c.slug = ${s(c.slug)}`,
    'on conflict (seed_key) do nothing;');
}
out.push('commit;', '');
writeFileSync(new URL('./seed.sql', import.meta.url), out.join('\n'));
console.log('supabase/seed/seed.sql yangilandi');
