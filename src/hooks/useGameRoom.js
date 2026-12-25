'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getBrowserSupabase } from '@/lib/supabase/browser';
import { api } from '@/services/http';

const POLL_CONNECTED = 10_000; // onlayn signali va ehtiyot sinxronlash
const POLL_OFFLINE = 2_000; // Realtime uzilganda

/**
 * Xona holati. Manba doim server: Realtime to'liq holatni tarqatadi, uzilganda esa so'rovlar o'rnini bosadi.
 * Bosqich vaqti tugaganda istalgan mijoz /tick chaqiradi, vaqtni server tekshiradi.
 */
export function useGameRoom(roomId) {
  const [room, setRoom] = useState({ state: null, me: null, isHost: false, selected: null });
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);
  const [clockOffset, setClockOffset] = useState(0);
  const offset = useRef(-Infinity);
  const base = `/api/games/${roomId}`;

  const apply = useCallback((state, extra) => {
    // Eng kichik kechikishli o'lchov server soatiga eng yaqin bo'ladi
    const measured = Date.parse(state.serverNow) - Date.now();
    if (measured > offset.current) {
      offset.current = measured;
      setClockOffset(measured);
    }
    setRoom((prev) => {
      if (prev.state && state.version < prev.state.version) return extra ? { ...prev, me: extra.me, isHost: extra.isHost } : prev;
      const sameQuestion = prev.state?.questionIndex === state.questionIndex && !['lobby', 'countdown'].includes(state.phase);
      return {
        state,
        me: extra ? extra.me : prev.me,
        isHost: extra ? extra.isHost : prev.isHost,
        selected: extra?.me?.selected ?? (sameQuestion ? prev.selected : null),
      };
    });
  }, []);

  const refresh = useCallback(async () => {
    try {
      const data = await api(base, { method: 'GET' });
      apply(data.state, data);
      setError(null);
    } catch (e) {
      if (['NOT_IN_ROOM', 'ROOM_NOT_FOUND', 'VALIDATION', 'SUPABASE_NOT_CONFIGURED'].includes(e.code)) setError(e);
      else setRoom((prev) => { if (!prev.state) setError(e); return prev; });
    }
  }, [base, apply]);

  // Realtime obunasi (yopiq kanal: faqat server yuboradi)
  useEffect(() => {
    const supabase = getBrowserSupabase();
    let channel;
    let cancelled = false;
    (async () => {
      await supabase.realtime.setAuth();
      if (cancelled) return;
      channel = supabase.channel(`room:${roomId}`, { config: { private: true } })
        .on('broadcast', { event: 'state' }, ({ payload }) => apply(payload))
        .on('broadcast', { event: 'answered' }, ({ payload }) => setRoom((prev) => {
          if (prev.state?.phase !== 'question' || prev.state.questionIndex !== payload.questionIndex) return prev;
          return { ...prev, state: { ...prev.state, players: prev.state.players.map((p) => (p.id === payload.playerId ? { ...p, answered: true } : p)) } };
        }))
        .subscribe((status) => {
          setConnected(status === 'SUBSCRIBED');
          if (status === 'SUBSCRIBED') refresh(); // obunagacha o'tkazib yuborilgan o'zgarishlar
        });
    })();
    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [roomId, apply, refresh]);

  // Dastlabki yuklash, davriy signal, sahifaga yoki tarmoqqa qaytish
  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const id = setInterval(refresh, connected ? POLL_CONNECTED : POLL_OFFLINE);
    const wake = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', refresh);
    return () => {
      clearTimeout(first);
      clearInterval(id);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('online', refresh);
    };
  }, [refresh, connected]);

  // Chetlatilgan o'yinchi yangi holatda ko'rinmaydi: shaxsni serverdan qayta so'raymiz
  const { state, me, isHost } = room;
  const gone = Boolean(me && state && !state.players.some((p) => p.id === me.id && !p.left));
  useEffect(() => {
    if (!gone) return;
    const id = setTimeout(refresh, 0);
    return () => clearTimeout(id);
  }, [gone, refresh]);

  // Bosqich muddati tugaganda serverni turtish. Boshlovchi birinchi, qolganlar tasodifiy kechikish bilan (zaxira).
  const { phase, phaseEndsAt, version } = state ?? {};
  useEffect(() => {
    if (!phaseEndsAt) return;
    let timer;
    const grace = phase === 'question' ? 250 : 0;
    const wait = Date.parse(phaseEndsAt) + grace - (Date.now() + offset.current);
    const nudge = async () => {
      try { await api(`${base}/tick`); } catch { /* keyingi urinishda */ }
      timer = setTimeout(nudge, 1500); // yangi holat kelsa, effekt tozalanadi
    };
    timer = setTimeout(nudge, Math.max(0, wait) + (isHost ? 60 : 500 + Math.random() * 1200));
    return () => clearTimeout(timer);
  }, [base, phase, phaseEndsAt, version, isHost]);

  const send = useCallback((action, body) => api(`${base}/${action}`, { body }), [base]);
  const answer = useCallback(async (questionIndex, selected) => {
    setRoom((prev) => ({ ...prev, selected }));
    try {
      await send('answer', { questionIndex, selected });
    } catch (e) {
      // Javob yetib bormagan bo'lsa, o'yinchi yana urinib ko'ra oladi
      if (e.code !== 'ALREADY_ANSWERED') setRoom((prev) => ({ ...prev, selected: null }));
      refresh();
      throw e;
    }
  }, [send, refresh]);

  return { ...room, error, connected, clockOffset, refresh, send, answer };
}
