import 'server-only';
import { run } from '@/lib/db';
import { PAGE_SIZE } from '@/lib/constants';
import { getServiceSupabase } from '@/lib/supabase/server';
import { toChallenge } from './challenges';

const db = () => getServiceSupabase();
const range = (page) => [(page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1];
export const pageOf = (value) => Math.max(1, Number.parseInt(value, 10) || 1);
/** LIKE maxsus belgilarini ekranlash */
const like = (value) => `%${value.replace(/[\\%_]/g, '\\$&')}%`;

export async function adminOverview() {
  const total = (table, filter = (q) => q) => run(filter(db().from(table).select('id', { count: 'exact', head: true }))).then((r) => r.count);
  const [challenges, questions, drafts, players, games, live, sessions, newQuestions, newChallenges, popular] = await Promise.all([
    total('challenges'), total('questions'), total('questions', (q) => q.eq('status', 'draft')), total('game_players'),
    total('game_sessions', (q) => q.not('finished_at', 'is', null)),
    total('game_rooms', (q) => q.neq('status', 'finished').gt('expires_at', new Date().toISOString())),
    run(db().from('game_sessions').select('id, challenge_title, mode, player_count, started_at, finished_at').order('started_at', { ascending: false }).limit(6)),
    run(db().from('questions').select('id, question, source, created_at').neq('source', 'seed').order('created_at', { ascending: false }).limit(4)),
    run(db().from('challenges').select('id, title, created_at').order('created_at', { ascending: false }).limit(3)),
    run(db().from('challenges').select('id, title, art, play_count').order('play_count', { ascending: false }).order('title').limit(5)),
  ]);
  const activity = [
    ...sessions.map((s) => ({ id: s.id, kind: 'game', title: s.challenge_title, detail: `${s.player_count} o'yinchi`, at: s.started_at })),
    ...newQuestions.map((q) => ({ id: q.id, kind: 'question', title: q.question, detail: q.source === 'ai' ? 'AI savoli' : "Qo'lda yaratilgan", at: q.created_at })),
    ...newChallenges.map((c) => ({ id: c.id, kind: 'challenge', title: c.title, detail: "Challenge qo'shildi", at: c.created_at })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
  return { totals: { challenges, questions, drafts, players, games, live }, activity, popular };
}

export async function adminChallenges() {
  const rows = await run(db().from('challenges').select(`*, category:categories (id, slug, name, icon, color), questions (count)`).order('created_at', { ascending: false }));
  return rows.map(toChallenge);
}

/** Tanlash ro'yxatlari uchun qisqa ko'rinish */
export const challengeOptions = () => run(db().from('challenges').select('id, title').order('title'));

export async function questionBank({ q = '', category = '', difficulty = '', challenge = '', status = '', page = 1, all = false }) {
  let query = db().from('questions')
    .select('id, question, options, correct_answer, explanation, difficulty, status, source, challenge_id, category_id, created_at, category:categories (name), challenge:challenges (title)', { count: 'exact' });
  if (q) query = query.ilike('question', like(q));
  if (category) query = query.eq('category_id', category);
  if (difficulty) query = query.eq('difficulty', difficulty);
  if (challenge === 'none') query = query.is('challenge_id', null);
  else if (challenge) query = query.eq('challenge_id', challenge);
  if (status) query = query.eq('status', status);
  query = query.order('created_at', { ascending: false }).order('id');
  const { rows, count } = await run(all ? query.range(page * 1000, page * 1000 + 999) : query.range(...range(page)));
  return {
    count,
    rows: rows.map((r) => ({
      id: r.id, question: r.question, options: r.options, correctAnswer: r.correct_answer, explanation: r.explanation, difficulty: r.difficulty,
      status: r.status, source: r.source, challengeId: r.challenge_id, categoryId: r.category_id, category: r.category?.name ?? null, challenge: r.challenge?.title ?? null,
    })),
  };
}

export async function adminCategories() {
  const rows = await run(db().from('categories').select('id, slug, name, icon, color, challenges (count), questions (count)').order('name'));
  return rows.map(({ challenges, questions, ...c }) => ({ ...c, challengeCount: challenges[0].count, questionCount: questions[0].count }));
}

export async function adminPlayers({ q = '', page = 1 }) {
  let query = db().from('game_players')
    .select('id, nickname, avatar, score, correct_count, joined_at, left_at, room:game_rooms (pin, mode, status, challenge:challenges (title))', { count: 'exact' });
  if (q) query = query.ilike('nickname', like(q));
  return run(query.order('joined_at', { ascending: false }).range(...range(page)));
}

export const adminUsers = () => run(db().from('profiles').select('id, display_name, role, created_at').order('created_at', { ascending: false }).limit(200));

export async function adminSessions({ page = 1 }) {
  return run(db().from('game_sessions')
    .select('id, challenge_title, mode, player_count, started_at, finished_at, results, room:game_rooms!game_sessions_room_id_fkey (pin, status)', { count: 'exact' })
    .order('started_at', { ascending: false }).range(...range(page)));
}

export async function adminSettings() {
  const s = await run(db().from('game_settings').select('*').single());
  return {
    scoring: s.scoring, defaultQuestionTime: s.default_question_time, defaultMaxPlayers: s.default_max_players, maxPlayersLimit: s.max_players_limit,
    roomTtlMinutes: s.room_ttl_minutes, revealSeconds: s.reveal_seconds, leaderboardSeconds: s.leaderboard_seconds, aiDailyLimit: s.ai_daily_limit,
  };
}
