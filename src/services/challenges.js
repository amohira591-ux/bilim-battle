import 'server-only';
import { run } from '@/lib/db';
import { getServiceSupabase } from '@/lib/supabase/server';

const FIELDS = `id, slug, title, description, difficulty, art, is_published, play_count, created_by, created_at, category_id,
  category:categories (id, slug, name, icon, color), questions (count)`;

export const toChallenge = (row) => ({
  id: row.id, slug: row.slug, title: row.title, description: row.description, difficulty: row.difficulty, art: row.art,
  isPublished: row.is_published, playCount: row.play_count, ownerId: row.created_by, createdAt: row.created_at,
  categoryId: row.category_id, category: row.category, questionCount: row.questions?.[0]?.count ?? 0,
});

/** Nashr qilingan challenge'lar; userId berilsa, shu foydalanuvchining shaxsiylari ham qo'shiladi */
export async function listChallenges({ userId } = {}) {
  let query = getServiceSupabase().from('challenges').select(FIELDS).eq('questions.status', 'approved');
  query = userId ? query.or(`is_published.eq.true,created_by.eq.${userId}`) : query.eq('is_published', true);
  const rows = await run(query.order('play_count', { ascending: false }).order('created_at').order('title'));
  return rows.map(toChallenge).filter((c) => c.questionCount > 0);
}

export const listCategories = () => run(getServiceSupabase().from('categories').select('id, slug, name, icon, color').order('name'));

export async function publicStats() {
  const db = getServiceSupabase();
  const total = (table, filter = (q) => q) => run(filter(db.from(table).select('id', { count: 'exact', head: true }))).then((r) => r.count);
  const [challenges, questions, players, games] = await Promise.all([
    total('challenges', (q) => q.eq('is_published', true)),
    total('questions', (q) => q.eq('status', 'approved')),
    total('game_players'),
    total('game_sessions', (q) => q.not('finished_at', 'is', null)),
  ]);
  return { challenges, questions, players, games };
}

export async function listPublicRooms() {
  const rows = await run(getServiceSupabase().from('game_rooms')
    .select('id, pin, mode, max_players, challenge:challenges (title, art), game_players (count)')
    .eq('status', 'waiting').eq('visibility', 'public').gt('expires_at', new Date().toISOString())
    .is('game_players.left_at', null)
    .order('created_at', { ascending: false }).limit(12));
  return rows.map((r) => ({ id: r.id, pin: r.pin, mode: r.mode, maxPlayers: r.max_players, challenge: r.challenge, players: r.game_players[0]?.count ?? 0 }))
    .filter((r) => r.challenge && r.players < r.maxPlayers);
}

export async function gameDefaults() {
  const s = await run(getServiceSupabase().from('game_settings').select('default_question_time, default_max_players, max_players_limit').single());
  return { questionTime: s.default_question_time, maxPlayers: s.default_max_players, maxPlayersLimit: s.max_players_limit };
}

const slugify = (title) => title.toLowerCase().replace(/['ʻʼ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'challenge';
/** Takrorlanmas slug: nom + qisqa tasodifiy qo'shimcha */
export const makeSlug = (title) => `${slugify(title)}-${crypto.randomUUID().slice(0, 6)}`;

export const toQuestionRow = (q, extra) => ({
  question: q.question, options: q.options, correct_answer: q.correctAnswer, explanation: q.explanation, difficulty: q.difficulty, ...extra,
});

/** Savollarni saqlaydi; shu challenge'da allaqachon borlari o'tkazib yuboriladi */
export async function insertQuestions(questions, extra) {
  const rows = await run(getServiceSupabase().from('questions')
    .upsert(questions.map((q) => toQuestionRow(q, extra)), { onConflict: 'challenge_id,fingerprint', ignoreDuplicates: true }).select('id'));
  return { saved: rows.length, skipped: questions.length - rows.length };
}
