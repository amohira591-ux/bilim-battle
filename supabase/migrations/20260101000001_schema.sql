-- BILIM BATTLE: asosiy jadvallar
create extension if not exists pgcrypto with schema extensions;

create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------- Profillar (Supabase Auth foydalanuvchilari) ----------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Boshlovchi' check (char_length(display_name) between 1 and 40),
  role         text not null default 'host' check (role in ('host', 'admin')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Rol HECH QACHON foydalanuvchi metama'lumotidan olinmaydi.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'display_name'), 40), ''), 'Boshlovchi'))
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Kontent ----------
create table public.categories (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  name       text not null unique check (char_length(name) between 2 and 40),
  icon       text not null default 'sparkles',
  color      text not null default '#6C4AFF' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.challenges (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  title        text not null check (char_length(title) between 3 and 80),
  description  text not null default '' check (char_length(description) <= 400),
  category_id  uuid references public.categories (id) on delete set null,
  difficulty   text not null default 'mixed' check (difficulty in ('easy', 'medium', 'hard', 'mixed')),
  art          text not null default 'spark',
  is_published boolean not null default false,
  play_count   integer not null default 0 check (play_count >= 0),
  created_by   uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index challenges_published_idx on public.challenges (is_published, play_count desc);
create index challenges_category_idx on public.challenges (category_id);
create index challenges_owner_idx on public.challenges (created_by);

create table public.questions (
  id             uuid primary key default gen_random_uuid(),
  seed_key       text unique,
  challenge_id   uuid references public.challenges (id) on delete cascade,
  category_id    uuid references public.categories (id) on delete set null,
  question       text not null check (char_length(question) between 5 and 400),
  options        jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4),
  correct_answer smallint not null check (correct_answer between 0 and 3),
  explanation    text not null default '' check (char_length(explanation) <= 800),
  difficulty     text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  status         text not null default 'approved' check (status in ('draft', 'approved')),
  source         text not null default 'manual' check (source in ('seed', 'manual', 'ai')),
  created_by     uuid references public.profiles (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  -- Tinish belgilari va harf kattaligidan qat'i nazar bir xil savolni aniqlaydi
  fingerprint    text generated always as (md5(lower(regexp_replace(question, '[^[:alnum:]]', '', 'g')))) stored,
  constraint questions_unique_per_challenge unique nulls not distinct (challenge_id, fingerprint)
);
create index questions_challenge_idx on public.questions (challenge_id, status);
create index questions_category_idx on public.questions (category_id);
create index questions_created_idx on public.questions (created_at desc);

-- ---------- Sozlamalar (yagona qator) ----------
create table public.game_settings (
  id                    smallint primary key default 1 check (id = 1),
  scoring               jsonb not null default '{
    "classic": {"base": 1000, "speedBonus": 500},
    "solo":    {"base": 1000, "speedBonus": 500},
    "team":    {"base": 1000, "speedBonus": 500},
    "speed":   {"base": 400,  "speedBonus": 1600},
    "streakBonus": 100,
    "streakMax": 5
  }'::jsonb,
  default_question_time integer not null default 20 check (default_question_time between 5 and 120),
  default_max_players   integer not null default 40 check (default_max_players between 1 and 100),
  max_players_limit     integer not null default 100 check (max_players_limit between 2 and 100),
  room_ttl_minutes      integer not null default 120 check (room_ttl_minutes between 10 and 1440),
  reveal_seconds        integer not null default 6 check (reveal_seconds between 2 and 30),
  leaderboard_seconds   integer not null default 5 check (leaderboard_seconds between 2 and 30),
  ai_daily_limit        integer not null default 300 check (ai_daily_limit between 0 and 10000),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
insert into public.game_settings (id) values (1) on conflict do nothing;

-- ---------- O'yin ----------
create table public.game_rooms (
  id               uuid primary key default gen_random_uuid(),
  pin              text not null check (pin ~ '^[0-9]{6}$'),
  challenge_id     uuid references public.challenges (id) on delete set null,
  host_user_id     uuid references public.profiles (id) on delete set null,
  host_token_hash  text not null,
  mode             text not null check (mode in ('classic', 'solo', 'team', 'speed')),
  visibility       text not null default 'private' check (visibility in ('public', 'private')),
  status           text not null default 'waiting' check (status in ('waiting', 'active', 'finished')),
  phase            text not null default 'lobby'
                     check (phase in ('lobby', 'countdown', 'question', 'reveal', 'leaderboard', 'finished')),
  settings         jsonb not null,
  max_players      integer not null check (max_players between 1 and 100),
  session_id       uuid,
  question_index   integer not null default 0,
  phase_started_at timestamptz not null default now(),
  phase_ends_at    timestamptz,
  version          bigint not null default 1,
  expires_at       timestamptz not null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
-- PIN faqat tugamagan xonalar orasida noyob; tugagach qayta ishlatiladi
create unique index game_rooms_live_pin_idx on public.game_rooms (pin) where status <> 'finished';
create index game_rooms_public_idx on public.game_rooms (created_at desc) where status = 'waiting' and visibility = 'public';
create index game_rooms_expiry_idx on public.game_rooms (expires_at) where status <> 'finished';
create index game_rooms_challenge_idx on public.game_rooms (challenge_id);

create table public.game_sessions (
  id              uuid primary key default gen_random_uuid(),
  room_id         uuid not null references public.game_rooms (id) on delete cascade,
  challenge_id    uuid references public.challenges (id) on delete set null,
  challenge_title text not null,
  mode            text not null,
  -- Savollarning o'yin boshidagi nusxasi (to'g'ri javoblar bilan): mijozga hech qachon to'liq yuborilmaydi
  questions       jsonb not null,
  player_count    integer not null default 0,
  results         jsonb,
  started_at      timestamptz not null default now(),
  finished_at     timestamptz
);
create index game_sessions_started_idx on public.game_sessions (started_at desc);
create index game_sessions_room_idx on public.game_sessions (room_id);
create index game_sessions_challenge_idx on public.game_sessions (challenge_id);
alter table public.game_rooms add constraint game_rooms_session_fk
  foreign key (session_id) references public.game_sessions (id) on delete set null;

create table public.game_players (
  id            uuid primary key default gen_random_uuid(),
  room_id       uuid not null references public.game_rooms (id) on delete cascade,
  nickname      text not null check (char_length(nickname) between 2 and 16),
  avatar        text not null,
  team          smallint check (team between 0 and 3),
  token_hash    text not null,
  score         integer not null default 0 check (score >= 0),
  streak        integer not null default 0,
  correct_count integer not null default 0,
  last_seen_at  timestamptz not null default now(),
  left_at       timestamptz,
  joined_at     timestamptz not null default now()
);
create unique index game_players_nickname_idx on public.game_players (room_id, lower(nickname)) where left_at is null;
create index game_players_joined_idx on public.game_players (joined_at desc);

create table public.game_answers (
  id             uuid primary key default gen_random_uuid(),
  session_id     uuid not null references public.game_sessions (id) on delete cascade,
  player_id      uuid not null references public.game_players (id) on delete cascade,
  question_index integer not null check (question_index >= 0),
  selected       smallint not null check (selected between 0 and 3),
  is_correct     boolean not null,
  points         integer not null default 0 check (points >= 0),
  response_ms    integer not null check (response_ms >= 0),
  created_at     timestamptz not null default now(),
  -- Takroriy javobga qarshi yakuniy kafolat
  constraint game_answers_once unique (session_id, player_id, question_index)
);
create index game_answers_player_idx on public.game_answers (player_id);

-- ---------- So'rovlar cheklovi (serverless uchun bazada) ----------
create table public.rate_limits (
  key          text primary key,
  hits         integer not null,
  window_start timestamptz not null
);

create trigger profiles_updated      before update on public.profiles      for each row execute function public.set_updated_at();
create trigger categories_updated    before update on public.categories    for each row execute function public.set_updated_at();
create trigger questions_updated     before update on public.questions     for each row execute function public.set_updated_at();
create trigger challenges_updated    before update on public.challenges    for each row execute function public.set_updated_at();
create trigger game_settings_updated before update on public.game_settings for each row execute function public.set_updated_at();
create trigger game_rooms_updated    before update on public.game_rooms    for each row execute function public.set_updated_at();
