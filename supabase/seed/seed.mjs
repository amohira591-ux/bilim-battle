// Idempotent seed: qayta ishga tushirilsa takror yaratmaydi va admin tahrirlarini o'zgartirmaydi.
import { seedCategories, seedChallenges } from '../../src/data/index.js';
import { adminClient, must } from './env.mjs';

const db = adminClient();
const skip = (onConflict) => ({ onConflict, ignoreDuplicates: true });

must(await db.from('categories').upsert(seedCategories, skip('slug')));
const categories = must(await db.from('categories').select('id, slug'));
const categoryId = (slug) => categories.find((c) => c.slug === slug)?.id ?? null;

must(await db.from('challenges').upsert(
  seedChallenges.map((c) => ({
    slug: c.slug, title: c.title, description: c.description, art: c.art,
    difficulty: c.difficulty, is_published: true, category_id: categoryId(c.category.slug),
  })), skip('slug')));
const challenges = must(await db.from('challenges').select('id, slug').in('slug', seedChallenges.map((c) => c.slug)));

let created = 0;
for (const c of seedChallenges) {
  const challengeId = challenges.find((x) => x.slug === c.slug).id;
  const rows = must(await db.from('questions').upsert(
    c.questions.map((q) => ({
      seed_key: q.seedKey, challenge_id: challengeId, category_id: categoryId(c.category.slug),
      question: q.question, options: q.options, correct_answer: q.correctAnswer,
      explanation: q.explanation, difficulty: q.difficulty, status: 'approved', source: 'seed',
    })), skip('seed_key')).select('id'));
  created += rows.length;
  console.log(`${c.title}: ${rows.length} ta yangi savol`);
}
const { count } = await db.from('questions').select('id', { count: 'exact', head: true }).eq('source', 'seed');
console.log(`Tayyor. Yangi savollar: ${created}. Bazadagi boshlang'ich savollar: ${count}.`);
