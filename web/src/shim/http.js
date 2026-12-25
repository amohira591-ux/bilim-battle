import { SUPABASE_URL } from '../config';

// O'yinchi va boshlovchi tokenlari shu brauzerda turadi: sahifa yangilansa, o'yinga qaytiladi
const memory = {};
const save = (key, value) => { memory[key] = value; try { localStorage.setItem(key, value); } catch { /* xotirada qoladi */ } };
const load = (key) => { try { return localStorage.getItem(key) ?? memory[key]; } catch { return memory[key]; } };

/** Asl loyihadagi /api/... so'rovlarini Supabase Edge Function'ga yo'naltiradi */
export async function api(path, { method = 'POST', body, signal } = {}) {
  const roomId = path.match(/^\/api\/games\/([^/]+)/)?.[1];
  const player = roomId && load(`bb_p_${roomId}`);
  const host = roomId && load(`bb_h_${roomId}`);
  let response;
  try {
    response = await fetch(`${SUPABASE_URL}/functions/v1/game${path.replace(/^\/api/, '')}`, {
      method, signal, cache: 'no-store',
      headers: { ...(body !== undefined && { 'Content-Type': 'application/json' }), ...(player && { 'x-bb-player': player }), ...(host && { 'x-bb-host': host }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (cause) {
    if (cause.name === 'AbortError') throw cause;
    throw Object.assign(new Error("Internet aloqasi yo'q. Ulanishni tekshirib, qayta urinib ko'ring."), { code: 'NETWORK', cause });
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw Object.assign(new Error(data?.error?.message ?? "Server javob bermadi. Qayta urinib ko'ring."), { code: data?.error?.code ?? 'INTERNAL', status: response.status });
  if (data?.playerToken) save(`bb_p_${data.roomId}`, data.playerToken);
  if (data?.hostToken) save(`bb_h_${data.roomId}`, data.hostToken);
  return data;
}
