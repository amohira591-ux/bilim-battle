import { body, clientKey, rateLimit, route } from '@/lib/api';
import { getProfile } from '@/lib/auth';
import { rpc } from '@/lib/db';
import { hashToken, newToken, saveHostToken, savePlayerToken } from '@/lib/game/tokens';
import { createRoomSchema } from '@/lib/validations';
import { listPublicRooms } from '@/services/challenges';

export const GET = route(async () => ({ rooms: await listPublicRooms() }));

export const POST = route(async (request) => {
  await rateLimit(`room:${clientKey(request)}`, 30, 600);
  const input = await body(request, createRoomSchema);
  const profile = await getProfile();
  const hostToken = newToken();
  const hostHash = hashToken(hostToken);

  const { roomId, pin } = await rpc('create_room', {
    p_challenge_id: input.challengeId, p_host_user_id: profile?.id ?? null, p_host_token_hash: hostHash,
    p_mode: input.mode, p_visibility: input.visibility, p_max_players: input.maxPlayers,
    p_settings: {
      questionTime: input.questionTime, questionCount: input.questionCount, teamCount: input.teamCount,
      randomQuestions: input.randomQuestions, randomAnswers: input.randomAnswers,
    },
  });
  await saveHostToken(roomId, hostToken);

  if (input.player) {
    const token = newToken();
    const { playerId } = await rpc('join_room', { p_pin: pin, p_nickname: input.player.nickname, p_avatar: input.player.avatar, p_token_hash: hashToken(token) });
    await savePlayerToken(roomId, playerId, token);
    if (input.mode === 'solo') await rpc('start_game', { p_room_id: roomId, p_host_token_hash: hostHash });
  }
  return { roomId, pin };
});
