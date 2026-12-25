import { body, parse, route } from '@/lib/api';
import { rpc } from '@/lib/db';
import { AppError } from '@/lib/errors';
import { clearPlayerToken, readIdentity } from '@/lib/game/tokens';
import { answerSchema, hostNextSchema, kickSchema, teamSchema } from '@/lib/validations';
import { z } from 'zod';

const host = (action, schema, toArgs = () => ({})) => async (request, roomId, id) => {
  if (!id.hostHash) throw new AppError('NOT_HOST');
  const input = schema ? await body(request, schema) : undefined;
  await rpc('host_action', { p_room_id: roomId, p_host_token_hash: id.hostHash, p_action: action, ...toArgs(input) });
};
const player = (id, roomId) => {
  if (!id.playerId || !id.playerHash) throw new AppError('NOT_IN_ROOM');
  return { p_room_id: roomId, p_player_id: id.playerId, p_token_hash: id.playerHash };
};

const actions = {
  start: async (_request, roomId, id) => {
    if (!id.hostHash) throw new AppError('NOT_HOST');
    await rpc('start_game', { p_room_id: roomId, p_host_token_hash: id.hostHash });
  },
  next: host('next', hostNextSchema, (v) => ({ p_version: v.version })),
  end: host('end'),
  replay: host('replay'),
  kick: host('kick', kickSchema, (v) => ({ p_player_id: v.playerId })),

  answer: async (request, roomId, id) => {
    const input = await body(request, answerSchema);
    return rpc('submit_answer', { ...player(id, roomId), p_question_index: input.questionIndex, p_selected: input.selected });
  },
  team: async (request, roomId, id) => {
    const { team } = await body(request, teamSchema);
    await rpc('player_action', { ...player(id, roomId), p_action: 'team', p_team: team });
  },
  leave: async (_request, roomId, id) => {
    await rpc('player_action', { ...player(id, roomId), p_action: 'leave' });
    await clearPlayerToken(roomId);
  },
  tick: async (_request, roomId, id) => {
    if (!id.hostHash && !id.playerHash) throw new AppError('NOT_IN_ROOM');
    return { advanced: await rpc('tick_room', { p_room_id: roomId }) };
  },
};

export const POST = route(async (request, { roomId, action }) => {
  parse(z.object({ roomId: z.guid() }), { roomId });
  if (!Object.hasOwn(actions, action)) throw new AppError('NOT_FOUND');
  return actions[action](request, roomId, await readIdentity(roomId));
});
