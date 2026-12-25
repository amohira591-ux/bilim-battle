import { body, clientKey, rateLimit, route } from '@/lib/api';
import { rpc } from '@/lib/db';
import { hashToken, newToken, savePlayerToken } from '@/lib/game/tokens';
import { joinSchema } from '@/lib/validations';

export const POST = route(async (request) => {
  const key = clientKey(request);
  // Bitta sinf bitta IP ortida bo'lishi mumkin: umumiy chegara keng, noto'g'ri PIN chegarasi tor
  await rateLimit(`join:${key}`, 150, 60);
  await rateLimit(`pin-miss:${key}`, 25, 60, { cost: 0 });
  const { pin, nickname, avatar } = await body(request, joinSchema);
  const token = newToken();
  try {
    const { roomId, playerId } = await rpc('join_room', { p_pin: pin, p_nickname: nickname, p_avatar: avatar, p_token_hash: hashToken(token) });
    await savePlayerToken(roomId, playerId, token);
    return { roomId };
  } catch (error) {
    if (error.code === 'ROOM_NOT_FOUND') await rateLimit(`pin-miss:${key}`, 25, 60);
    throw error;
  }
});
