import { body, route } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { run } from '@/lib/db';
import { getServiceSupabase } from '@/lib/supabase/server';
import { settingsSchema } from '@/lib/validations';

export const PUT = route(async (request) => {
  await requireAdmin();
  const v = await body(request, settingsSchema);
  await run(getServiceSupabase().from('game_settings').update({
    scoring: v.scoring, default_question_time: v.defaultQuestionTime, default_max_players: v.defaultMaxPlayers, max_players_limit: v.maxPlayersLimit,
    room_ttl_minutes: v.roomTtlMinutes, reveal_seconds: v.revealSeconds, leaderboard_seconds: v.leaderboardSeconds, ai_daily_limit: v.aiDailyLimit,
  }).eq('id', 1));
});
