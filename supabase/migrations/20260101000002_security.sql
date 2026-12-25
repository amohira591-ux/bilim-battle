-- Row Level Security. Barcha yozish amallari serverda (service_role) bajariladi.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;

alter table public.profiles      enable row level security;
alter table public.categories    enable row level security;
alter table public.challenges    enable row level security;
alter table public.questions     enable row level security;
alter table public.game_settings enable row level security;
alter table public.game_rooms    enable row level security;
alter table public.game_sessions enable row level security;
alter table public.game_players  enable row level security;
alter table public.game_answers  enable row level security;
alter table public.rate_limits   enable row level security;

-- Standart ruxsatlarni olib tashlab, faqat keraklisini beramiz
revoke all on all tables in schema public from anon, authenticated;
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;

grant select on public.categories, public.challenges to anon, authenticated;
grant select on public.profiles, public.questions, public.game_settings, public.game_rooms,
                public.game_sessions, public.game_players, public.game_answers to authenticated;

create policy "Kategoriyalar hammaga ochiq" on public.categories for select to anon, authenticated using (true);
create policy "Nashr qilingan challenge'lar ochiq" on public.challenges for select to anon, authenticated
  using (is_published or created_by = (select auth.uid()) or (select public.is_admin()));

-- Savollarda to'g'ri javob bor: faqat muallif va admin ko'radi
create policy "Savollarni muallif va admin ko'radi" on public.questions for select to authenticated
  using (created_by = (select auth.uid()) or (select public.is_admin()));
create policy "O'z profili yoki admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Admin: sozlamalar" on public.game_settings for select to authenticated using ((select public.is_admin()));
create policy "Admin: xonalar"    on public.game_rooms    for select to authenticated using ((select public.is_admin()));
create policy "Admin: sessiyalar" on public.game_sessions for select to authenticated using ((select public.is_admin()));
create policy "Admin: o'yinchilar" on public.game_players for select to authenticated using ((select public.is_admin()));
create policy "Admin: javoblar"   on public.game_answers  for select to authenticated using ((select public.is_admin()));
-- rate_limits: siyosat yo'q, ya'ni mijozlarga butunlay yopiq

-- Realtime: xona kanalini tinglash mumkin, lekin mijozdan yuborish mumkin emas
-- (insert siyosati yo'q). Shu sabab soxta holat tarqatib bo'lmaydi.
create policy "Xona kanalini tinglash" on realtime.messages for select to anon, authenticated
  using (realtime.messages.extension = 'broadcast' and (select realtime.topic()) like 'room:%');
