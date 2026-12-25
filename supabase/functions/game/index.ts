// O'yin serveri (Supabase Edge Function): statik sayt (web/) uchun /api/rooms va /api/games o'rnini bosadi.
// Barcha qoidalar bazadagi funksiyalarda; bu yerda faqat tekshiruv, cheklov va shaxsni aniqlash.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@4';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const CORS = {
  'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, x-bb-player, x-bb-host',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '86400',
};
const ERRORS: Record<string, [number, string]> = {
  ROOM_NOT_FOUND: [404, "Bunday PIN bilan faol xona topilmadi. Raqamlarni tekshirib ko'ring."],
  ROOM_CLOSED: [410, 'Bu xona yopilgan yoki muddati tugagan.'],
  ROOM_FULL: [409, "Xona to'lgan. Boshlovchidan joy ochishni so'rang."],
  GAME_ALREADY_STARTED: [409, "O'yin allaqachon boshlangan. Keyingi raundni kuting."],
  NICKNAME_TAKEN: [409, 'Bu taxallus xonada band. Boshqasini tanlang.'],
  NOT_IN_ROOM: [403, "Siz bu xonada emassiz. PIN orqali qo'shiling."],
  NOT_HOST: [403, 'Bu amalni faqat boshlovchi bajara oladi.'],
  NO_PLAYERS: [409, "Boshlash uchun kamida bitta o'yinchi kerak."],
  NEED_TWO_TEAMS: [409, "Team Battle uchun kamida ikki jamoada o'yinchi bo'lishi kerak."],
  ANSWER_CLOSED: [409, 'Bu savolga javob qabul qilish yakunlangan.'],
  ANSWER_LATE: [409, 'Vaqt tugadi, javob qabul qilinmadi.'],
  ALREADY_ANSWERED: [409, 'Bu savolga allaqachon javob bergansiz.'],
  CHALLENGE_NOT_FOUND: [404, 'Challenge topilmadi.'],
  NO_QUESTIONS: [409, "Bu challenge'da tasdiqlangan savollar yo'q."],
  PIN_UNAVAILABLE: [503, "Bo'sh PIN topilmadi. Birozdan so'ng qayta urinib ko'ring."],
  BAD_ACTION: [400, "Bu amalni hozir bajarib bo'lmaydi."],
  NOT_FOUND: [404, "Ma'lumot topilmadi."],
  RATE_LIMITED: [429, "Juda ko'p so'rov yuborildi. Birozdan so'ng qayta urinib ko'ring."],
  INTERNAL: [500, "Kutilmagan xatolik yuz berdi. Qayta urinib ko'ring."],
};
class AppError extends Error {
  constructor(public code: string, message?: string, public status = ERRORS[code]?.[0] ?? 422) { super(message ?? ERRORS[code]?.[1]); }
}

// deno-lint-ignore no-explicit-any
async function run(query: PromiseLike<any>) {
  const { data, error } = await query;
  if (!error) return data;
  if (ERRORS[error.message]) throw new AppError(error.message);
  console.error('[db]', error.code, error.message);
  throw new AppError('INTERNAL');
}
const rpc = (name: string, args: Record<string, unknown>) => run(db.rpc(name, args));

const hex = (bytes: ArrayBuffer | Uint8Array) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
const hash = async (text: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
const newToken = () => hex(crypto.getRandomValues(new Uint8Array(24)));
const clientKey = async (req: Request) =>
  (await hash(req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local')).slice(0, 24);
async function rateLimit(key: string, max: number, seconds: number, cost = 1) {
  if (!await rpc('hit_rate_limit', { p_key: key, p_max: max, p_window_seconds: seconds, p_cost: cost })) throw new AppError('RATE_LIMITED');
}

const clean = (v: string) => v.normalize('NFC').replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, '')
  .replace(/[ʻʼ‘’`´]/g, "'").replace(/\s+/g, ' ').trim();
const uuid = z.guid("Noto'g'ri identifikator");
const player = {
  nickname: z.string("Taxallus kiritilishi shart").transform(clean).pipe(z.string().min(2, "Taxallus kamida 2 ta belgidan iborat bo'lsin").max(16, 'Taxallus 16 ta belgidan oshmasin')
    .regex(/^[\p{L}\p{N} _.'-]+$/u, "Faqat harf, raqam va . _ - ' belgilaridan foydalaning")),
  avatar: z.enum(['bars', 'tulki', 'boyqush', 'robot', 'ajdar', 'panda', 'ayiq', 'quyon', 'qurbaqa', 'fazogir', 'mushuk', 'sher'], 'Avatar tanlang'),
};
const joinSchema = z.object({ pin: z.string().transform((v) => v.replace(/\D/g, '')).pipe(z.string().length(6, "PIN 6 ta raqamdan iborat bo'ladi")), ...player });
const roomSchema = z.object({
  challengeId: uuid, mode: z.enum(['classic', 'solo', 'team', 'speed']), visibility: z.enum(['public', 'private']).default('private'),
  maxPlayers: z.coerce.number().int().min(1).max(100).default(40), questionTime: z.coerce.number().int().min(5).max(120).default(20),
  questionCount: z.coerce.number().int().min(1).max(50).default(10), teamCount: z.coerce.number().int().min(2).max(4).default(2),
  randomQuestions: z.boolean().default(true), randomAnswers: z.boolean().default(true), player: z.object(player).nullish(),
}).refine((v) => v.mode !== 'solo' || v.player, "Solo o'yin uchun taxallus kerak");
const matchSchema = z.object(player);

async function input<T>(req: Request, schema: z.ZodType<T>): Promise<T> {
  const result = schema.safeParse(await req.json().catch(() => ({})));
  if (!result.success) throw new AppError('VALIDATION', result.error.issues[0].message);
  return result.data;
}
const checkId = (id: string) => { if (!uuid.safeParse(id).success) throw new AppError('ROOM_NOT_FOUND'); };

async function join(pin: string, p: { nickname: string; avatar: string }) {
  const token = newToken();
  const { roomId, playerId } = await rpc('join_room', { p_pin: pin, p_nickname: p.nickname, p_avatar: p.avatar, p_token_hash: await hash(token) });
  return { roomId, playerToken: `${playerId}.${token}` };
}
async function open(v: z.infer<typeof roomSchema>) {
  const hostToken = newToken();
  const hostHash = await hash(hostToken);
  const { roomId, pin } = await rpc('create_room', {
    p_challenge_id: v.challengeId, p_host_user_id: null, p_host_token_hash: hostHash, p_mode: v.mode, p_visibility: v.visibility, p_max_players: v.maxPlayers,
    p_settings: { questionTime: v.questionTime, questionCount: v.questionCount, teamCount: v.teamCount, randomQuestions: v.randomQuestions, randomAnswers: v.randomAnswers },
  });
  const me = v.player ? await join(pin, v.player) : {};
  if (v.mode === 'solo') await rpc('start_game', { p_room_id: roomId, p_host_token_hash: hostHash });
  return { ...me, roomId, pin, hostToken };
}

async function publicRooms() {
  const rows = await run(db.from('game_rooms').select('id, pin, mode, max_players, challenge:challenges (title, art), game_players (count)')
    .eq('status', 'waiting').eq('visibility', 'public').gt('expires_at', new Date().toISOString()).is('game_players.left_at', null)
    .gt('game_players.last_seen_at', new Date(Date.now() - 45_000).toISOString()).order('created_at', { ascending: false }).limit(30));
  // deno-lint-ignore no-explicit-any
  return rows.map((r: any) => ({ id: r.id, pin: r.pin, mode: r.mode, maxPlayers: r.max_players, challenge: r.challenge, players: r.game_players[0]?.count ?? 0 }))
    // deno-lint-ignore no-explicit-any
    .filter((r: any) => r.challenge && r.players > 0 && r.players < r.maxPlayers).slice(0, 12);
}

async function siteData() {
  const count = async (table: string, not?: string) => {
    let q = db.from(table).select('id', { count: 'exact', head: true });
    if (not) q = q.not(not, 'is', null);
    return (await q).count ?? 0;
  };
  const [rows, categories, settings, players, games] = await Promise.all([
    run(db.from('challenges').select('id, slug, title, description, difficulty, art, play_count, created_at, category_id, category:categories (id, slug, name, icon, color), questions (count)')
      .eq('is_published', true).eq('questions.status', 'approved').order('play_count', { ascending: false }).order('created_at').order('title')),
    run(db.from('categories').select('id, slug, name, icon, color').order('name')),
    run(db.from('game_settings').select('default_question_time, max_players_limit').single()),
    count('game_players'), count('game_sessions', 'finished_at'),
  ]);
  // deno-lint-ignore no-explicit-any
  const challenges = rows.map((r: any) => ({
    id: r.id, slug: r.slug, title: r.title, description: r.description, difficulty: r.difficulty, art: r.art, isPublished: true, playCount: r.play_count,
    createdAt: r.created_at, categoryId: r.category_id, category: r.category, questionCount: r.questions[0]?.count ?? 0,
    // deno-lint-ignore no-explicit-any
  })).filter((c: any) => c.questionCount > 0);
  return { challenges, categories, stats: { players, games }, defaults: { questionTime: settings.default_question_time, maxPlayers: 20, maxPlayersLimit: settings.max_players_limit } };
}

/** 1 ga 1: kutayotgan odam bo'lsa unga ulaydi va o'yinni boshlaydi, bo'lmasa kutish xonasini ochadi. Bot yo'q. */
async function match(p: z.infer<typeof matchSchema>) {
  const token = newToken();
  const hostToken = newToken();
  const { roomId, playerId, isHost } = await rpc('match_duel', { p_nickname: p.nickname, p_avatar: p.avatar, p_token_hash: await hash(token), p_host_token_hash: await hash(hostToken) });
  return { roomId, playerToken: `${playerId}.${token}`, ...(isHost && { hostToken }) };
}

async function game(req: Request, roomId: string, action?: string) {
  checkId(roomId);
  const [playerId, token] = (req.headers.get('x-bb-player') ?? '').split('.');
  const hostToken = req.headers.get('x-bb-host');
  const hostHash = hostToken ? await hash(hostToken) : null;
  const me = token && uuid.safeParse(playerId).success ? { p_room_id: roomId, p_player_id: playerId, p_token_hash: await hash(token) } : null;
  if (!action) return rpc('get_room_state', { p_room_id: roomId, p_player_id: me?.p_player_id ?? null, p_token_hash: me?.p_token_hash ?? null, p_host_token_hash: hostHash });

  if (action === 'answer' || action === 'team' || action === 'leave') {
    if (!me) throw new AppError('NOT_IN_ROOM');
    if (action === 'answer') {
      const v = await input(req, z.object({ questionIndex: z.number().int().min(0), selected: z.number().int().min(0).max(3) }));
      return rpc('submit_answer', { ...me, p_question_index: v.questionIndex, p_selected: v.selected });
    }
    const team = action === 'team' ? (await input(req, z.object({ team: z.number().int().min(0).max(3) }))).team : null;
    return rpc('player_action', { ...me, p_action: action, p_team: team });
  }
  if (action === 'tick') {
    if (!me && !hostHash) throw new AppError('NOT_IN_ROOM');
    return { advanced: await rpc('tick_room', { p_room_id: roomId }) };
  }
  if (!hostHash) throw new AppError('NOT_HOST');
  if (action === 'start') return rpc('start_game', { p_room_id: roomId, p_host_token_hash: hostHash });
  const host = { p_room_id: roomId, p_host_token_hash: hostHash, p_action: action };
  if (action === 'next') return rpc('host_action', { ...host, p_version: (await input(req, z.object({ version: z.number().int() }))).version });
  if (action === 'kick') return rpc('host_action', { ...host, p_player_id: (await input(req, z.object({ playerId: uuid }))).playerId });
  if (action === 'end' || action === 'replay') return rpc('host_action', host);
  throw new AppError('NOT_FOUND');
}

async function handle(req: Request) {
  const [resource, id, action] = new URL(req.url).pathname.replace(/^(\/functions\/v1)?\/game\/?/, '').split('/');
  const get = req.method === 'GET';
  if (resource === 'data' && get) return siteData();
  if (resource === 'games' && id && get !== Boolean(action)) return game(req, id, action);
  if (resource === 'rooms' && !id && get) return { rooms: await publicRooms() };
  if (get) throw new AppError('NOT_FOUND');

  const key = await clientKey(req);
  if (resource === 'rooms' && !id) {
    await rateLimit(`room:${key}`, 60, 600);
    return open(await input(req, roomSchema));
  }
  if (resource === 'match' && !id) {
    await rateLimit(`match:${key}`, 60, 600);
    return match(await input(req, matchSchema));
  }
  if (resource === 'rooms' && id === 'join') {
    // Bitta sinf bitta IP ortida bo'lishi mumkin: umumiy chegara keng, noto'g'ri PIN chegarasi tor
    await rateLimit(`join:${key}`, 150, 60);
    await rateLimit(`pin-miss:${key}`, 25, 60, 0);
    const v = await input(req, joinSchema);
    try { return await join(v.pin, v); } catch (e) {
      if ((e as AppError).code === 'ROOM_NOT_FOUND') await rateLimit(`pin-miss:${key}`, 25, 60);
      throw e;
    }
  }
  throw new AppError('NOT_FOUND');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const reply = (data: unknown, status = 200) => Response.json(data, { status, headers: { ...CORS, 'Cache-Control': 'no-store' } });
  try {
    return reply(await handle(req) ?? { ok: true });
  } catch (e) {
    const known = e instanceof AppError ? e : new AppError('INTERNAL');
    if (known !== e) console.error(e);
    return reply({ error: { code: known.code, message: known.message } }, known.status);
  }
});
