// Haqiqiy multiplayer testi: ishlab turgan server (BASE_URL) va Supabase bilan.
// Ishga tushirish: npm run dev, so'ng boshqa terminalda npm run test:game
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000';
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!/localhost|127\.0\.0\.1/.test(URL_ ?? '') && process.env.ALLOW_REMOTE !== '1') {
  console.error("Bu test bazaga sinov xonalarini yozadi. Faqat mahalliy yoki sinov loyihasida ishlating (ALLOW_REMOTE=1).");
  process.exit(1);
}
const db = createClient(URL_, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clients = [];

/** Alohida cookie idishiga ega "brauzer" */
class Client {
  cookies = new Map();
  states = [];
  events = [];
  async call(path, body, method = 'POST') {
    const res = await fetch(BASE + path, {
      method, headers: { 'Content-Type': 'application/json', Cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ') },
      body: method === 'GET' ? undefined : JSON.stringify(body ?? {}),
    });
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(';');
      this.cookies.set(pair.slice(0, pair.indexOf('=')), pair.slice(pair.indexOf('=') + 1));
    }
    return { status: res.status, body: await res.json() };
  }
  async ok(...args) {
    const r = await this.call(...args);
    assert.equal(r.status, 200, `${args[0]}: ${JSON.stringify(r.body)}`);
    return r.body;
  }
  async fails(code, ...args) {
    const r = await this.call(...args);
    assert.equal(r.body.error?.code, code, `${args[0]}: ${JSON.stringify(r.body)}`);
  }
  async listen(roomId) {
    const sb = createClient(URL_, ANON, { auth: { persistSession: false } });
    clients.push(sb);
    await sb.realtime.setAuth();
    this.channel = sb.channel(`room:${roomId}`, { config: { private: true, broadcast: { ack: true } } })
      .on('broadcast', { event: 'state' }, ({ payload }) => this.states.push(payload))
      .on('broadcast', { event: 'answered' }, ({ payload }) => this.events.push(payload));
    await new Promise((resolve, reject) => this.channel.subscribe((s, e) => (s === 'SUBSCRIBED' ? resolve() : s !== 'CLOSED' && reject(e ?? new Error(s)))));
  }
  async waitFor(test, ms = 12_000) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      const hit = this.states.findLast(test);
      if (hit) return hit;
      await sleep(25);
    }
    throw new Error(`Realtime holati kelmadi: ${test}`);
  }
}
const tickUntil = async (client, roomId, watcher, test) => {
  const stop = Date.now() + 15_000;
  while (Date.now() < stop && !watcher.states.some(test)) { await client.call(`/api/games/${roomId}/tick`); await sleep(150); }
  return watcher.waitFor(test, 500);
};
const phase = (name, index) => (s) => s.phase === name && (index === undefined || s.questionIndex === index);
const correctOf = async (roomId, index) => {
  const { data } = await db.from('game_rooms').select('session:game_sessions!game_rooms_session_fk (questions)').eq('id', roomId).single();
  return data.session.questions[index].correctAnswer;
};
const { data: challenge } = await db.from('challenges').select('id').eq('slug', 'koinot-sirlari').single();
const roomConfig = (extra) => ({ challengeId: challenge.id, mode: 'classic', maxPlayers: 10, questionTime: 8, questionCount: 2, ...extra });
const open = async (extra) => { const host = new Client(); return { host, ...(await host.ok('/api/rooms', roomConfig(extra))) }; };
const join = async (pin, nickname) => { const p = new Client(); await p.ok('/api/rooms/join', { pin, nickname, avatar: 'bars' }); return p; };

const tests = {
  async 'classic: to\'liq o\'yin, Realtime, ball va himoya'() {
    const { host, roomId, pin } = await open();
    assert.match(pin, /^\d{6}$/);
    await host.listen(roomId);
    await host.fails('NO_PLAYERS', `/api/games/${roomId}/start`);
    const [a, b, c] = await Promise.all(['Ali', 'Vali', "O'g'iloy"].map((n) => join(pin, n)));
    await host.waitFor((s) => s.players.length === 3);
    await new Client().fails('NICKNAME_TAKEN', '/api/rooms/join', { pin, nickname: 'ALI', avatar: 'bars' });
    await a.fails('NOT_HOST', `/api/games/${roomId}/start`);
    await new Client().fails('NOT_IN_ROOM', `/api/games/${roomId}`, null, 'GET');

    await Promise.all([a, b, c].map((p) => p.listen(roomId)));
    await host.ok(`/api/games/${roomId}/start`);
    await new Client().fails('GAME_ALREADY_STARTED', '/api/rooms/join', { pin, nickname: 'Kech', avatar: 'bars' });
    await a.waitFor(phase('countdown'));
    const early = await a.ok(`/api/games/${roomId}/tick`);
    assert.equal(early.advanced, false, 'erta tick bosqichni almashtirmasin');

    const q0 = await tickUntil(a, roomId, a, phase('question', 0));
    await Promise.all([b, c].map((p) => p.waitFor(phase('question', 0), 1000)));
    assert.equal(q0.question.options.length, 4);
    assert.equal(q0.reveal, null);
    assert.ok(!JSON.stringify(q0).includes('correctAnswer'), "to'g'ri javob savol davomida oshkor bo'lmasin");

    const right = await correctOf(roomId, 0);
    const wrong = (right + 1) % 4;
    // Bitta o'yinchidan 5 ta parallel javob: faqat bittasi qabul qilinadi
    const spam = await Promise.all(Array.from({ length: 5 }, () => a.call(`/api/games/${roomId}/answer`, { questionIndex: 0, selected: right })));
    assert.deepEqual(spam.map((r) => r.status).sort(), [200, 409, 409, 409, 409]);
    assert.ok(!('isCorrect' in spam.find((r) => r.status === 200).body));
    const mid = await b.ok(`/api/games/${roomId}`, null, 'GET');
    assert.equal(mid.state.players.find((p) => p.nickname === 'Ali').score, 0, 'ball natijagacha yashirin');
    await a.fails('ANSWER_CLOSED', `/api/games/${roomId}/answer`, { questionIndex: 1, selected: 0 });
    // Birovning id'si bilan, lekin o'z tokeni bilan javob berishga urinish
    const thief = new Client();
    const [playerId] = b.cookies.get(`bb_p_${roomId}`).split('.');
    thief.cookies.set(`bb_p_${roomId}`, `${playerId}.soxta-token`);
    await thief.fails('NOT_IN_ROOM', `/api/games/${roomId}/answer`, { questionIndex: 0, selected: right });

    await sleep(1200);
    await b.ok(`/api/games/${roomId}/answer`, { questionIndex: 0, selected: right });
    await c.ok(`/api/games/${roomId}/answer`, { questionIndex: 0, selected: wrong });
    const r0 = await b.waitFor(phase('reveal', 0), 2000); // hamma javob berdi: vaqt kutilmaydi
    assert.equal(r0.reveal.correctAnswer, right);
    assert.equal(r0.reveal.counts[right], 2);
    const by = Object.fromEntries(r0.players.map((p) => [p.nickname, p]));
    assert.ok(by.Ali.score > by.Vali.score && by.Vali.score > 1000, 'tezroq javob ko\'proq ball');
    assert.ok(by.Ali.score <= 1500);
    assert.equal(by["O'g'iloy"].score, 0);
    assert.equal(b.events.length >= 1, true, 'answered hodisasi');

    // Boshlovchi ikki marta bossa ham bitta bosqich o'tadi
    await Promise.all([1, 2].map(() => host.ok(`/api/games/${roomId}/next`, { version: r0.version })));
    await a.waitFor(phase('leaderboard', 0), 2000);
    // Boshlovchisiz: o'yinchi tick orqali davom ettiradi
    await tickUntil(b, roomId, b, phase('question', 1));
    const again = await correctOf(roomId, 1);
    await a.ok(`/api/games/${roomId}/answer`, { questionIndex: 1, selected: again });
    // Qayta ulanish: sahifa yangilanganda tanlov va ball saqlanadi
    const back = await a.ok(`/api/games/${roomId}`, null, 'GET');
    assert.equal(back.me.selected, again);
    // b va c javob bermaydi: vaqt tugaydi va kech javob rad etiladi
    const r1 = await tickUntil(host, roomId, host, phase('reveal', 1));
    await b.fails('ANSWER_CLOSED', `/api/games/${roomId}/answer`, { questionIndex: 1, selected: again });
    assert.equal(r1.players.find((p) => p.nickname === 'Ali').streak, 2);
    assert.equal(r1.players.find((p) => p.nickname === 'Vali').streak, 0);
    const end = await tickUntil(host, roomId, a, phase('finished'));
    assert.equal(end.players[0].nickname, 'Ali');
    assert.equal(end.players[0].correctCount, 2);

    await c.ok(`/api/games/${roomId}/leave`);
    await host.ok(`/api/games/${roomId}/replay`);
    const lobby = await a.waitFor((s) => s.phase === 'lobby' && s.version > end.version, 2000);
    assert.deepEqual(lobby.players.map((p) => [p.nickname, p.score]), [['Ali', 0], ['Vali', 0]]);
  },

  async 'team: teng taqsimlash, jamoa almashtirish, o\'rtacha ball'() {
    const { host, roomId, pin } = await open({ mode: 'team', teamCount: 2, questionCount: 1 });
    const players = [];
    for (const n of ['Bir', 'Ikki', 'Uch']) players.push(await join(pin, n));
    const before = await host.ok(`/api/games/${roomId}`, null, 'GET');
    assert.deepEqual(before.state.teams.map((t) => t.members).sort(), [1, 2]);
    const mine = before.state.players.find((p) => p.nickname === 'Ikki').team;
    await players[1].ok(`/api/games/${roomId}/team`, { team: 1 - mine });
    await host.fails('NEED_TWO_TEAMS', `/api/games/${roomId}/start`);
    await players[1].ok(`/api/games/${roomId}/team`, { team: mine });
    await host.listen(roomId);
    await host.ok(`/api/games/${roomId}/start`);
    await tickUntil(host, roomId, host, phase('question', 0));
    const right = await correctOf(roomId, 0);
    await Promise.all(players.map((p) => p.ok(`/api/games/${roomId}/answer`, { questionIndex: 0, selected: right })));
    const { players: ps, teams } = await host.waitFor(phase('reveal', 0), 2000);
    for (const t of teams) {
      const members = ps.filter((p) => p.team === t.team);
      assert.equal(t.score, Math.round(members.reduce((s, p) => s + p.score, 0) / members.length));
    }
  },

  async 'solo: darhol boshlanadi, reytingsiz davom etadi'() {
    const { host, roomId } = await open({ mode: 'solo', player: { nickname: 'Yolgiz', avatar: 'tulki' } });
    await host.listen(roomId);
    const s = await host.ok(`/api/games/${roomId}`, null, 'GET');
    assert.equal(s.state.phase, 'countdown');
    assert.ok(s.me && s.isHost);
    await tickUntil(host, roomId, host, phase('question', 0));
    await host.ok(`/api/games/${roomId}/answer`, { questionIndex: 0, selected: 0 });
    const r = await host.waitFor(phase('reveal', 0), 2000);
    await host.ok(`/api/games/${roomId}/next`, { version: r.version });
    await host.waitFor(phase('question', 1), 2000);
    await host.ok(`/api/games/${roomId}/end`);
    await host.waitFor(phase('finished'), 2000);
  },

  async 'speed: tezlik bonusi asosiy balldan katta'() {
    const { host, roomId, pin } = await open({ mode: 'speed', questionCount: 1 });
    const [fast, slow] = await Promise.all([join(pin, 'Tez'), join(pin, 'Sekin')]);
    await host.listen(roomId);
    await host.ok(`/api/games/${roomId}/start`);
    await tickUntil(host, roomId, host, phase('question', 0));
    const right = await correctOf(roomId, 0);
    await fast.ok(`/api/games/${roomId}/answer`, { questionIndex: 0, selected: right });
    await sleep(4000);
    await slow.ok(`/api/games/${roomId}/answer`, { questionIndex: 0, selected: right });
    const { players } = await host.waitFor(phase('reveal', 0), 2000);
    assert.ok(players[0].score - players[1].score > 600, JSON.stringify(players.map((p) => p.score)));
  },

  async 'xona: to\'lishi, chetlatish, muddat, noto\'g\'ri ma\'lumot'() {
    const { host, roomId, pin } = await open({ maxPlayers: 2 });
    const joins = await Promise.all(['Aa', 'Bb', 'Cc', 'Dd'].map((nickname) => new Client().call('/api/rooms/join', { pin, nickname, avatar: 'bars' })));
    assert.equal(joins.filter((r) => r.status === 200).length, 2, 'parallel kirishda ham limit oshmasin');
    const { state } = await host.ok(`/api/games/${roomId}`, null, 'GET');
    await host.ok(`/api/games/${roomId}/kick`, { playerId: state.players[0].id });
    await join(pin, 'Yangi');
    await db.from('game_rooms').update({ expires_at: new Date(Date.now() - 1000).toISOString() }).eq('id', roomId);
    await new Client().fails('ROOM_NOT_FOUND', '/api/rooms/join', { pin, nickname: 'Kech', avatar: 'bars' });
    assert.equal((await host.ok(`/api/games/${roomId}`, null, 'GET')).state.status, 'finished');
    for (const bad of [{ pin: '12', nickname: 'Ali', avatar: 'bars' }, { pin, nickname: '<script>', avatar: 'bars' }, { pin, nickname: 'Ali', avatar: 'x' }]) {
      await new Client().fails('VALIDATION', '/api/rooms/join', bad);
    }
    await host.fails('VALIDATION', '/api/rooms', roomConfig({ questionTime: 1 }));
  },

  async 'xavfsizlik: RLS, RPC va Realtime mijozlarga yopiq'() {
    const anon = createClient(URL_, ANON, { auth: { persistSession: false } });
    clients.push(anon);
    for (const table of ['questions', 'game_rooms', 'game_sessions', 'game_players', 'game_answers', 'profiles', 'rate_limits', 'game_settings']) {
      const { data, error } = await anon.from(table).select('*').limit(1);
      assert.ok(error || data.length === 0, `${table} ochiq qolgan`);
    }
    assert.ok((await anon.from('challenges').select('id')).data.length >= 10);
    assert.ok((await anon.from('challenges').update({ title: 'xxxx' }).eq('id', challenge.id).select()).error);
    for (const [fn, args] of [['tick_room', { p_room_id: challenge.id }], ['room_public_state', { p_room_id: challenge.id }], ['hit_rate_limit', { p_key: 'x', p_max: 1, p_window_seconds: 1 }]]) {
      assert.ok((await anon.rpc(fn, args)).error, `${fn} ochiq qolgan`);
    }
    // Mijoz xona kanaliga soxta holat yubora olmaydi
    const { host, roomId } = await open();
    await host.listen(roomId);
    const attacker = new Client();
    await attacker.listen(roomId);
    await attacker.channel.send({ type: 'broadcast', event: 'state', payload: { phase: 'hacked' } });
    await sleep(800);
    assert.ok(!host.states.some((s) => s.phase === 'hacked'), 'soxta holat tarqaldi');
    for (const path of ['/api/admin/questions', '/api/admin/settings', '/api/ai/generate', '/api/challenges']) {
      await new Client().fails('UNAUTHORIZED', path, {}, path.endsWith('settings') ? 'PUT' : 'POST');
    }
  },
};

const only = process.argv[2];
const selected = Object.entries(tests).filter(([name]) => !only || name.includes(only));
await db.from('rate_limits').delete().neq('key', '');
const results = await Promise.allSettled(selected.map(([, run]) => run()));
results.forEach((r, i) => console.log(r.status === 'fulfilled' ? 'OK  ' : 'XATO', selected[i][0], r.status === 'rejected' ? `\n${r.reason.stack}` : ''));
await Promise.all(clients.map((c) => c.removeAllChannels()));
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
