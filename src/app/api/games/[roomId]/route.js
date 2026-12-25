import { parse, route } from '@/lib/api';
import { rpc } from '@/lib/db';
import { AppError } from '@/lib/errors';
import { readIdentity } from '@/lib/game/tokens';
import { z } from 'zod';

/** To'liq holat + "onlayn" signali. Realtime uzilsa ham o'yin shu so'rov orqali davom etadi. */
export const GET = route(async (_request, { roomId }) => {
  parse(z.object({ roomId: z.guid(new AppError('ROOM_NOT_FOUND').message) }), { roomId });
  const id = await readIdentity(roomId);
  return rpc('get_room_state', { p_room_id: roomId, p_player_id: id.playerId, p_token_hash: id.playerHash, p_host_token_hash: id.hostHash });
});
