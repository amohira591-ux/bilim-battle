-- O'yin mexanikasi: barcha holat o'tishlari, vaqt tekshiruvi va ball hisoblash shu yerda.
-- Funksiyalarni faqat service_role chaqira oladi (fayl oxiriga qarang).

-- ---------- Yordamchilar ----------
create or replace function public.hit_rate_limit(p_key text, p_max integer, p_window_seconds integer, p_cost integer default 1)
returns boolean language plpgsql set search_path = '' as $$
declare v_hits integer;
begin
  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '2 days';
  end if;
  insert into public.rate_limits as r (key, hits, window_start) values (p_key, p_cost, now())
  on conflict (key) do update set
    hits = case when r.window_start < now() - make_interval(secs => p_window_seconds) then p_cost else r.hits + p_cost end,
    window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning hits into v_hits;
  -- p_cost = 0: hisoblamasdan tekshirish
  return case when p_cost = 0 then v_hits < p_max else v_hits <= p_max end;
end $$;

create or replace function public.expire_rooms() returns void
language sql set search_path = '' as $$
  update public.game_rooms set status = 'finished', phase = 'finished', phase_ends_at = null, version = version + 1
  where status <> 'finished' and expires_at < now();
$$;

create or replace function public.generate_pin() returns text
language plpgsql set search_path = '' as $$
declare v_pin text;
begin
  for i in 1..50 loop
    v_pin := lpad(floor(random() * 1000000)::int::text, 6, '0');
    if not exists (select 1 from public.game_rooms where pin = v_pin and status <> 'finished') then
      return v_pin;
    end if;
  end loop;
  raise exception 'PIN_UNAVAILABLE';
end $$;

-- ---------- Ochiq holat: mijozlarga yuboriladigan yagona ko'rinish ----------
-- To'g'ri javob faqat reveal/leaderboard bosqichida qo'shiladi.
create or replace function public.room_public_state(p_room_id uuid) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  r public.game_rooms;
  s public.game_sessions;
  q jsonb;
  v_players jsonb;
  v_teams jsonb;
  v_reveal jsonb;
  v_live boolean;
  v_challenge jsonb;
begin
  select * into r from public.game_rooms where id = p_room_id;
  if not found then return null; end if;
  if r.session_id is not null then
    select * into s from public.game_sessions where id = r.session_id;
    q := s.questions -> r.question_index;
  end if;
  v_live := r.phase = 'question';

  -- Savol davomida joriy savol ballari yashiriladi: aks holda javob to'g'riligi oshkor bo'lardi
  with base as (
    select p.*, a.selected, a.is_correct, a.points,
           p.score - case when v_live then coalesce(a.points, 0) else 0 end as shown_score,
           (p.last_seen_at > now() - interval '30 seconds') as connected
    from public.game_players p
    left join public.game_answers a
      on a.player_id = p.id and a.session_id = r.session_id and a.question_index = r.question_index
    where p.room_id = r.id and (p.left_at is null or p.left_at > s.started_at)
  ), ranked as (
    select *, rank() over (order by shown_score desc) as rnk from base
  )
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'nickname', nickname, 'avatar', avatar, 'team', team,
      'score', shown_score, 'rank', rnk, 'left', left_at is not null,
      'connected', connected and left_at is null,
      'answered', selected is not null,
      'streak', case when v_live then null else streak end,
      'correctCount', case when v_live then null else correct_count end,
      'result', case when r.phase in ('reveal', 'leaderboard') and selected is not null
        then jsonb_build_object('selected', selected, 'isCorrect', is_correct, 'points', points) end
    ) order by shown_score desc, joined_at), '[]'::jsonb)
  into v_players from ranked;

  if r.mode = 'team' then
    -- Jamoalar soni teng bo'lmasligi mumkin, shuning uchun o'rtacha ball olinadi
    select jsonb_agg(jsonb_build_object('team', t.team, 'score', t.score, 'members', t.members) order by t.score desc, t.team)
    into v_teams
    from (
      select g.team, coalesce(round(avg((p ->> 'score')::numeric)), 0)::int as score, count(p) as members
      from generate_series(0, (r.settings ->> 'teamCount')::int - 1) as g (team)
      left join jsonb_array_elements(v_players) p on (p ->> 'team')::int = g.team
      group by g.team
    ) t;
  end if;

  if r.phase in ('reveal', 'leaderboard') and q is not null then
    v_reveal := jsonb_build_object(
      'correctAnswer', q -> 'correctAnswer', 'explanation', q -> 'explanation',
      'counts', (select jsonb_agg((select count(*) from public.game_answers a
                   where a.session_id = r.session_id and a.question_index = r.question_index and a.selected = i) order by i)
                 from generate_series(0, 3) i));
  end if;

  select jsonb_build_object('id', c.id, 'slug', c.slug, 'title', c.title, 'art', c.art)
  into v_challenge from public.challenges c where c.id = r.challenge_id;

  return jsonb_build_object(
    'roomId', r.id, 'pin', r.pin, 'mode', r.mode, 'visibility', r.visibility,
    'status', r.status, 'phase', r.phase, 'version', r.version,
    'maxPlayers', r.max_players,
    'questionTime', (r.settings ->> 'questionTime')::int,
    'questionIndex', r.question_index,
    'totalQuestions', case when s.id is not null then jsonb_array_length(s.questions) else (r.settings ->> 'questionCount')::int end,
    'challenge', coalesce(v_challenge, jsonb_build_object('title', coalesce(s.challenge_title, 'Challenge'), 'art', 'spark')),
    'question', case when r.phase in ('question', 'reveal') then
        jsonb_build_object('question', q -> 'question', 'options', q -> 'options', 'difficulty', q -> 'difficulty') end,
    'phaseStartedAt', r.phase_started_at, 'phaseEndsAt', r.phase_ends_at,
    'expiresAt', r.expires_at, 'serverNow', clock_timestamp(),
    'players', v_players, 'teams', v_teams, 'reveal', v_reveal
  );
end $$;

create or replace function public.broadcast_room(p_room_id uuid) returns void
language plpgsql set search_path = '' as $$
begin
  perform realtime.send(public.room_public_state(p_room_id), 'state', 'room:' || p_room_id, true);
end $$;

-- ---------- Bosqichlar mashinasi ----------
-- Chaqiruvchi xona qatorini avval "for update" bilan qulflagan bo'lishi shart.
create or replace function public._advance_room(p_room_id uuid) returns void
language plpgsql set search_path = '' as $$
declare
  r public.game_rooms;
  v_total integer;
  v_next text;
  v_index integer;
  v_seconds numeric;
  v_now timestamptz := clock_timestamp();
begin
  select * into r from public.game_rooms where id = p_room_id;
  select jsonb_array_length(questions) into v_total from public.game_sessions where id = r.session_id;
  v_index := r.question_index;

  if r.phase = 'countdown' then
    v_next := 'question';
  elsif r.phase = 'question' then
    v_next := 'reveal';
    -- Javob bermaganlarning ketma-ketligi uziladi
    update public.game_players p set streak = 0
    where p.room_id = r.id and p.streak > 0 and not exists (
      select 1 from public.game_answers a
      where a.session_id = r.session_id and a.player_id = p.id and a.question_index = r.question_index);
  elsif r.phase = 'reveal' and v_index + 1 >= v_total then
    v_next := 'finished';
  elsif r.phase = 'reveal' and r.mode <> 'solo' then
    v_next := 'leaderboard';
  elsif r.phase in ('reveal', 'leaderboard') then
    v_next := 'question';
    v_index := v_index + 1;
  else
    return;
  end if;

  if v_next = 'finished' then
    perform public._finish_room(p_room_id);
    return;
  end if;

  v_seconds := case v_next
    when 'question' then (r.settings ->> 'questionTime')::numeric
    when 'reveal' then (r.settings ->> 'revealSeconds')::numeric
    else (r.settings ->> 'leaderboardSeconds')::numeric end;

  update public.game_rooms set phase = v_next, question_index = v_index,
    phase_started_at = v_now, phase_ends_at = v_now + make_interval(secs => v_seconds),
    version = version + 1
  where id = p_room_id;
end $$;

create or replace function public._finish_room(p_room_id uuid) returns void
language plpgsql set search_path = '' as $$
declare v_session uuid; v_challenge uuid;
begin
  update public.game_rooms set status = 'finished', phase = 'finished', phase_ends_at = null,
    phase_started_at = clock_timestamp(), version = version + 1
  where id = p_room_id returning session_id, challenge_id into v_session, v_challenge;

  update public.game_sessions set finished_at = clock_timestamp(),
    results = (select jsonb_agg(p - 'connected' - 'answered' - 'result')
               from jsonb_array_elements(public.room_public_state(p_room_id) -> 'players') p)
  where id = v_session and finished_at is null;
  if found then
    update public.challenges set play_count = play_count + 1 where id = v_challenge;
  end if;
end $$;

-- ---------- Tashqi amallar ----------
create or replace function public.create_room(
  p_challenge_id uuid, p_host_user_id uuid, p_host_token_hash text,
  p_mode text, p_visibility text, p_max_players integer, p_settings jsonb
) returns jsonb language plpgsql set search_path = '' as $$
declare
  g public.game_settings;
  v_available integer;
  r public.game_rooms;
begin
  perform public.expire_rooms();
  select * into g from public.game_settings where id = 1;

  if not exists (select 1 from public.challenges c where c.id = p_challenge_id
      and (c.is_published or c.created_by = p_host_user_id
           or exists (select 1 from public.profiles where id = p_host_user_id and role = 'admin'))) then
    raise exception 'CHALLENGE_NOT_FOUND';
  end if;
  select count(*) into v_available from public.questions where challenge_id = p_challenge_id and status = 'approved';
  if v_available = 0 then raise exception 'NO_QUESTIONS'; end if;

  -- Ikki xona bir vaqtda bir xil PIN olsa, unikal indeks ushlaydi va qayta uriniladi
  for i in 1..5 loop
    begin
      insert into public.game_rooms (pin, challenge_id, host_user_id, host_token_hash, mode, visibility, max_players, settings, expires_at)
      values (
        public.generate_pin(), p_challenge_id, p_host_user_id, p_host_token_hash, p_mode,
        case when p_mode = 'solo' then 'private' else p_visibility end,
        case when p_mode = 'solo' then 1 else least(p_max_players, g.max_players_limit) end,
        p_settings || jsonb_build_object(
          'questionCount', least((p_settings ->> 'questionCount')::int, v_available),
          'revealSeconds', case when p_mode = 'solo' then g.reveal_seconds + 4 else g.reveal_seconds end,
          'leaderboardSeconds', g.leaderboard_seconds,
          'ttlMinutes', g.room_ttl_minutes,
          'scoring', (g.scoring -> p_mode) || jsonb_build_object(
            'streakBonus', g.scoring -> 'streakBonus', 'streakMax', g.scoring -> 'streakMax')),
        now() + make_interval(mins => g.room_ttl_minutes))
      returning * into r;
      return jsonb_build_object('roomId', r.id, 'pin', r.pin);
    exception when unique_violation then null;
    end;
  end loop;
  raise exception 'PIN_UNAVAILABLE';
end $$;

create or replace function public.join_room(p_pin text, p_nickname text, p_avatar text, p_token_hash text)
returns jsonb language plpgsql set search_path = '' as $$
declare
  r public.game_rooms;
  v_team smallint;
  v_id uuid;
begin
  select * into r from public.game_rooms where pin = p_pin and status <> 'finished' for update;
  if not found or r.expires_at < now() then raise exception 'ROOM_NOT_FOUND'; end if;
  if r.status <> 'waiting' then raise exception 'GAME_ALREADY_STARTED'; end if;
  if (select count(*) from public.game_players where room_id = r.id and left_at is null) >= r.max_players then
    raise exception 'ROOM_FULL';
  end if;
  if r.mode = 'team' then
    select g into v_team
    from generate_series(0, (r.settings ->> 'teamCount')::int - 1) g
    left join public.game_players p on p.room_id = r.id and p.team = g and p.left_at is null
    group by g order by count(p.id), g limit 1;
  end if;
  begin
    insert into public.game_players (room_id, nickname, avatar, team, token_hash)
    values (r.id, p_nickname, p_avatar, v_team, p_token_hash) returning id into v_id;
  exception when unique_violation then raise exception 'NICKNAME_TAKEN';
  end;
  update public.game_rooms set version = version + 1 where id = r.id;
  perform public.broadcast_room(r.id);
  return jsonb_build_object('roomId', r.id, 'playerId', v_id, 'pin', r.pin);
end $$;

-- O'yinchi shaxsini token orqali tekshiradi
create or replace function public._verify_player(p_room_id uuid, p_player_id uuid, p_token_hash text)
returns public.game_players language plpgsql stable set search_path = '' as $$
declare p public.game_players;
begin
  select * into p from public.game_players
  where id = p_player_id and room_id = p_room_id and token_hash = p_token_hash and left_at is null;
  if not found then raise exception 'NOT_IN_ROOM'; end if;
  return p;
end $$;

create or replace function public._lock_room(p_room_id uuid) returns public.game_rooms
language plpgsql set search_path = '' as $$
declare r public.game_rooms;
begin
  select * into r from public.game_rooms where id = p_room_id for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  return r;
end $$;

-- Holatni olish + "men shu yerdaman" signali (qayta ulanish ham shu orqali)
create or replace function public.get_room_state(p_room_id uuid, p_player_id uuid, p_token_hash text, p_host_token_hash text)
returns jsonb language plpgsql set search_path = '' as $$
declare
  r public.game_rooms;
  p public.game_players;
  v_is_host boolean;
  v_was_away boolean := false;
  v_selected smallint;
begin
  select * into r from public.game_rooms where id = p_room_id;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  if r.status <> 'finished' and r.expires_at < now() then
    perform public.expire_rooms();
  end if;
  v_is_host := p_host_token_hash is not null and r.host_token_hash = p_host_token_hash;

  if p_player_id is not null then
    select * into p from public.game_players
    where id = p_player_id and room_id = p_room_id and token_hash = p_token_hash and left_at is null;
    if found then
      v_was_away := p.last_seen_at < now() - interval '30 seconds';
      if p.last_seen_at < now() - interval '4 seconds' then
        update public.game_players set last_seen_at = now() where id = p.id;
      end if;
      select selected into v_selected from public.game_answers
      where session_id = r.session_id and player_id = p.id and question_index = r.question_index;
    end if;
  end if;
  if p.id is null and not v_is_host then raise exception 'NOT_IN_ROOM'; end if;
  if v_was_away and r.status <> 'finished' then perform public.broadcast_room(p_room_id); end if;

  return jsonb_build_object('state', public.room_public_state(p_room_id),
    'me', case when p.id is not null then jsonb_build_object('id', p.id, 'selected', v_selected) end,
    'isHost', v_is_host);
end $$;

create or replace function public.start_game(p_room_id uuid, p_host_token_hash text)
returns void language plpgsql set search_path = '' as $$
declare
  r public.game_rooms;
  v_questions jsonb;
  v_session uuid;
  v_players integer;
  v_teams integer;
begin
  r := public._lock_room(p_room_id);
  if r.host_token_hash <> p_host_token_hash then raise exception 'NOT_HOST'; end if;
  if r.status = 'finished' or r.expires_at < now() then raise exception 'ROOM_CLOSED'; end if;
  if r.status <> 'waiting' then return; end if;

  select count(*), count(distinct team) into v_players, v_teams
  from public.game_players where room_id = r.id and left_at is null;
  if v_players = 0 then raise exception 'NO_PLAYERS'; end if;
  if r.mode = 'team' and v_teams < 2 then raise exception 'NEED_TWO_TEAMS'; end if;

  -- Savollar nusxasi: tartib va variantlar bir marta aralashtiriladi, hamma uchun bir xil
  select jsonb_agg(jsonb_build_object(
      'id', x.id, 'question', x.question, 'explanation', x.explanation, 'difficulty', x.difficulty,
      'options', o.options, 'correctAnswer', o.correct) order by x.ord)
  into v_questions
  from (
    select q.*, row_number() over (order by
        case when (r.settings ->> 'randomQuestions')::boolean then random() end,
        q.created_at, q.seed_key, q.id) as ord
    from public.questions q
    where q.challenge_id = r.challenge_id and q.status = 'approved'
    order by ord limit (r.settings ->> 'questionCount')::int
  ) x
  cross join lateral (
    select jsonb_agg(t.val order by t.pos) as options,
           (max(t.pos) filter (where t.idx = x.correct_answer + 1) - 1)::int as correct
    from (
      select e.val, e.idx, row_number() over (order by
        -- x.id ga bog'liqlik har savol uchun alohida aralashtirishni kafolatlaydi
        case when (r.settings ->> 'randomAnswers')::boolean then md5(x.id::text || r.id || r.version || e.idx) end, e.idx) as pos
      from jsonb_array_elements(x.options) with ordinality as e (val, idx)
    ) t
  ) o;
  if v_questions is null then raise exception 'NO_QUESTIONS'; end if;

  insert into public.game_sessions (room_id, challenge_id, challenge_title, mode, questions, player_count)
  select r.id, c.id, c.title, r.mode, v_questions, v_players from public.challenges c where c.id = r.challenge_id
  returning id into v_session;
  if v_session is null then raise exception 'CHALLENGE_NOT_FOUND'; end if;

  update public.game_rooms set status = 'active', phase = 'countdown', session_id = v_session, question_index = 0,
    phase_started_at = clock_timestamp(), phase_ends_at = clock_timestamp() + interval '4 seconds',
    expires_at = greatest(expires_at, now() + make_interval(mins => (r.settings ->> 'ttlMinutes')::int)),
    version = version + 1
  where id = r.id;
  perform public.broadcast_room(r.id);
end $$;

create or replace function public.submit_answer(
  p_room_id uuid, p_player_id uuid, p_token_hash text, p_question_index integer, p_selected integer
) returns jsonb language plpgsql set search_path = '' as $$
declare
  r public.game_rooms;
  p public.game_players;
  q jsonb;
  sc jsonb;
  v_now timestamptz;
  v_limit_ms numeric;
  v_ms numeric;
  v_correct boolean;
  v_points integer := 0;
  v_streak integer := 0;
  v_waiting integer;
begin
  -- Qulf: "vaqt tugadi" o'tishi va javob qabul qilish hech qachon ustma-ust tushmaydi
  r := public._lock_room(p_room_id);
  p := public._verify_player(p_room_id, p_player_id, p_token_hash);
  v_now := clock_timestamp();

  if r.status <> 'active' or r.phase <> 'question' or r.question_index <> p_question_index then
    raise exception 'ANSWER_CLOSED';
  end if;
  -- 250 ms: tarmoq kechikishi uchun kichik imtiyoz
  if v_now > r.phase_ends_at + interval '250 milliseconds' then raise exception 'ANSWER_LATE'; end if;

  select questions -> r.question_index into q from public.game_sessions where id = r.session_id;
  v_limit_ms := (r.settings ->> 'questionTime')::numeric * 1000;
  v_ms := least(v_limit_ms, greatest(0, extract(epoch from v_now - r.phase_started_at) * 1000));
  v_correct := (q ->> 'correctAnswer')::int = p_selected;

  if v_correct then
    sc := r.settings -> 'scoring';
    v_streak := p.streak + 1;
    v_points := (sc ->> 'base')::int
      + round((sc ->> 'speedBonus')::int * (1 - v_ms / v_limit_ms))
      + (sc ->> 'streakBonus')::int * least(v_streak - 1, (sc ->> 'streakMax')::int);
  end if;

  begin
    insert into public.game_answers (session_id, player_id, question_index, selected, is_correct, points, response_ms)
    values (r.session_id, p.id, r.question_index, p_selected, v_correct, v_points, v_ms::int);
  exception when unique_violation then raise exception 'ALREADY_ANSWERED';
  end;

  update public.game_players set score = score + v_points, streak = v_streak,
    correct_count = correct_count + v_correct::int, last_seen_at = v_now
  where id = p.id;

  -- Barcha faol o'yinchilar javob bergan bo'lsa, vaqt tugashini kutmaymiz
  select count(*) into v_waiting from public.game_players gp
  where gp.room_id = r.id and gp.left_at is null and gp.last_seen_at > now() - interval '30 seconds'
    and not exists (select 1 from public.game_answers a
      where a.session_id = r.session_id and a.player_id = gp.id and a.question_index = r.question_index);
  if v_waiting = 0 then
    perform public._advance_room(r.id);
    perform public.broadcast_room(r.id);
  else
    -- To'liq holat o'rniga yengil xabar: kim javob berganini bildiradi, to'g'riligini emas
    perform realtime.send(jsonb_build_object('playerId', p.id, 'questionIndex', r.question_index),
      'answered', 'room:' || r.id, true);
  end if;
  return jsonb_build_object('accepted', true);
end $$;

-- Vaqti tugagan bosqichni yakunlaydi. Istalgan ishtirokchi chaqirishi mumkin:
-- server soatiga qaraladi, shuning uchun erta yoki takroriy chaqiruv zararsiz.
create or replace function public.tick_room(p_room_id uuid) returns boolean
language plpgsql set search_path = '' as $$
declare r public.game_rooms;
begin
  r := public._lock_room(p_room_id);
  if r.status <> 'active' or r.phase_ends_at is null
     or clock_timestamp() < r.phase_ends_at + (case when r.phase = 'question' then interval '250 milliseconds' else interval '0' end) then
    return false;
  end if;
  perform public._advance_room(p_room_id);
  perform public.broadcast_room(p_room_id);
  return true;
end $$;

-- Boshlovchi boshqaruvi: next | end | replay | kick
create or replace function public.host_action(p_room_id uuid, p_host_token_hash text, p_action text, p_version bigint default null, p_player_id uuid default null)
returns void language plpgsql set search_path = '' as $$
declare r public.game_rooms;
begin
  r := public._lock_room(p_room_id);
  if r.host_token_hash <> p_host_token_hash then raise exception 'NOT_HOST'; end if;

  if p_action = 'next' then
    -- Versiya tekshiruvi: ikki marta bosish ikki bosqichni o'tkazib yubormaydi
    if r.status <> 'active' or r.version <> p_version then return; end if;
    perform public._advance_room(r.id);
  elsif p_action = 'end' then
    if r.status = 'finished' then return; end if;
    perform public._finish_room(r.id);
  elsif p_action = 'kick' then
    update public.game_players set left_at = now() where id = p_player_id and room_id = r.id and left_at is null;
    update public.game_rooms set version = version + 1 where id = r.id;
  elsif p_action = 'replay' then
    if r.status <> 'finished' then return; end if;
    update public.game_players set score = 0, streak = 0, correct_count = 0 where room_id = r.id;
    update public.game_rooms set status = 'waiting', phase = 'lobby', session_id = null, question_index = 0,
      phase_started_at = now(), phase_ends_at = null,
      pin = case when exists (select 1 from public.game_rooms x where x.pin = r.pin and x.status <> 'finished')
                 then public.generate_pin() else r.pin end,
      expires_at = now() + make_interval(mins => (r.settings ->> 'ttlMinutes')::int),
      version = version + 1
    where id = r.id;
  else
    raise exception 'BAD_ACTION';
  end if;
  perform public.broadcast_room(r.id);
end $$;

-- O'yinchi amallari: leave | team
create or replace function public.player_action(p_room_id uuid, p_player_id uuid, p_token_hash text, p_action text, p_team integer default null)
returns void language plpgsql set search_path = '' as $$
declare r public.game_rooms;
begin
  r := public._lock_room(p_room_id);
  perform public._verify_player(p_room_id, p_player_id, p_token_hash);
  if p_action = 'leave' then
    update public.game_players set left_at = now() where id = p_player_id;
  elsif p_action = 'team' then
    if r.status <> 'waiting' or r.mode <> 'team' or p_team not between 0 and (r.settings ->> 'teamCount')::int - 1 then
      raise exception 'BAD_ACTION';
    end if;
    update public.game_players set team = p_team where id = p_player_id;
  else
    raise exception 'BAD_ACTION';
  end if;
  update public.game_rooms set version = version + 1 where id = r.id;
  perform public.broadcast_room(r.id);
end $$;

-- Funksiyalar faqat server (service_role) uchun
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname in (
             'hit_rate_limit','expire_rooms','generate_pin','room_public_state','broadcast_room','_advance_room','_finish_room',
             'create_room','join_room','_verify_player','_lock_room','get_room_state','start_game','submit_answer',
             'tick_room','host_action','player_action','handle_new_user','set_updated_at')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;
