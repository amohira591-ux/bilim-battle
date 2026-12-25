-- 1 ga 1 raqib qidirish. Qulf tufayli bir lahzada bosgan ikki kishi ham albatta uchrashadi.
create or replace function public.match_duel(p_nickname text, p_avatar text, p_token_hash text, p_host_token_hash text)
returns jsonb language plpgsql set search_path = '' as $$
declare
  w record;
  j jsonb;
  c jsonb;
  v_challenge uuid;
begin
  perform pg_advisory_xact_lock(hashtext('bilim-battle:match_duel'));
  for w in
    select r.id, r.pin, r.host_token_hash, p.nickname from public.game_rooms r
    join public.game_players p on p.room_id = r.id and p.left_at is null and p.last_seen_at > now() - interval '20 seconds'
    where r.status = 'waiting' and r.visibility = 'public' and r.settings @> '{"duel": true}' and r.expires_at > now()
    order by r.created_at limit 5
  loop
    begin
      j := public.join_room(w.pin, case when lower(w.nickname) = lower(p_nickname) then left(p_nickname, 14) || ' 2' else p_nickname end, p_avatar, p_token_hash);
      perform public.start_game(w.id, w.host_token_hash);
      return j || '{"isHost": false}';
    exception when raise_exception then null; -- xona shu orada to'lgan yoki yopilgan: keyingisi
    end;
  end loop;

  select ch.id into v_challenge from public.challenges ch
  where ch.is_published and exists (select 1 from public.questions q where q.challenge_id = ch.id and q.status = 'approved')
  order by random() limit 1;
  if v_challenge is null then raise exception 'CHALLENGE_NOT_FOUND'; end if;
  c := public.create_room(v_challenge, null, p_host_token_hash, 'classic', 'public', 2,
    '{"questionTime": 15, "questionCount": 7, "teamCount": 2, "randomQuestions": true, "randomAnswers": true, "duel": true}');
  return public.join_room(c ->> 'pin', p_nickname, p_avatar, p_token_hash) || '{"isHost": true}';
end $$;
revoke all on function public.match_duel(text, text, text, text) from public, anon, authenticated;
grant execute on function public.match_duel(text, text, text, text) to service_role;
