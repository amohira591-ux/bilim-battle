import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';

// O'yinchi va boshlovchi shaxsi httpOnly cookie'dagi tasodifiy tokenda saqlanadi.
// Bazada faqat xesh turadi, shuning uchun sahifa yangilansa ham qayta ulanish ishlaydi.
export const newToken = () => randomBytes(24).toString('base64url');
export const hashToken = (token) => createHash('sha256').update(token).digest('hex');

const options = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 };

export async function savePlayerToken(roomId, playerId, token) {
  (await cookies()).set(`bb_p_${roomId}`, `${playerId}.${token}`, options);
}
export async function saveHostToken(roomId, token) {
  (await cookies()).set(`bb_h_${roomId}`, token, options);
}

export async function readIdentity(roomId) {
  const store = await cookies();
  const [playerId, token] = store.get(`bb_p_${roomId}`)?.value.split('.') ?? [];
  const host = store.get(`bb_h_${roomId}`)?.value;
  return { playerId: playerId ?? null, playerHash: token ? hashToken(token) : null, hostHash: host ? hashToken(host) : null };
}
export async function clearPlayerToken(roomId) {
  (await cookies()).delete(`bb_p_${roomId}`);
}
