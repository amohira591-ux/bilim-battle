'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Copy, Rocket, Share2, Users, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { MODES, TEAMS } from '@/lib/constants';
import { joinLink } from '@/lib/links';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { Avatar } from './Avatar';

export function LobbyView({ state, me, isHost, act }) {
  const toast = useToast();
  const [starting, setStarting] = useState(false);
  const players = state.players.filter((p) => !p.left);
  const isTeam = state.mode === 'team';
  const teamsReady = !isTeam || new Set(players.map((p) => p.team)).size >= 2;
  const isDuel = state.maxPlayers === 2;
  const waitingRival = isDuel && players.length === 1;
  const link = () => joinLink(state.pin);
  const copy = async () => {
    try { await navigator.clipboard.writeText(link()); toast.success('Havola nusxalandi'); } catch { toast.error("Nusxalab bo'lmadi. PIN'ni qo'lda yuboring."); }
  };
  const share = async () => {
    if (!navigator.share) return copy();
    try { await navigator.share({ title: 'BILIM BATTLE', text: `Jangga qo'shil! PIN: ${state.pin}`, url: link() }); } catch { /* foydalanuvchi bekor qildi */ }
  };
  const start = async () => {
    setStarting(true);
    await act('start');
    setStarting(false);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pt-6 pb-6 sm:px-6">
      <div className="grid items-center gap-6 rounded-[2rem] bg-white p-5 text-[#16103A] sm:p-8 md:grid-cols-[1fr_auto]">
        <div className="text-center md:text-left">
          <p className="font-bold text-[#5C5680]">O'yin PIN kodi</p>
          <p className="font-display text-[2.750rem] leading-none font-black tracking-[0.06em] text-brand tabular-nums sm:text-7xl" aria-label={`PIN: ${[...state.pin].join(' ')}`}>{state.pin.slice(0, 3)} {state.pin.slice(3)}</p>
          <p className="mt-3 font-medium text-[#5C5680]">{MODES[state.mode].name}, {state.totalQuestions} savol, har biriga {state.questionTime} soniya</p>
        </div>
        <div className="flex justify-center gap-3 md:flex-col">
          <Button icon={Share2} onClick={share}>Ulashish</Button>
          <Button variant="glass" icon={Copy} onClick={copy} className="!border-[#dfe2f6] !bg-[#eef0ff] !text-[#16103A]">Havola</Button>
        </div>
      </div>

      <div className="mt-7 mb-4 flex items-center gap-2 text-lg font-bold" aria-live="polite"><Users className="size-5" aria-hidden />{players.length} / {state.maxPlayers} o'yinchi</div>
      {players.length === 0 && (
        <div className="grid flex-1 place-content-center py-10 text-center"><div className="flex justify-center -space-x-2" aria-hidden>{['quyon', 'ayiq', 'qurbaqa'].map((a, i) => <motion.div key={a} animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 1.4, delay: i * 0.18 }}><Avatar name={a} className="size-16 opacity-80" /></motion.div>)}</div><p className="mt-5 text-lg text-white/85">O'yinchilar kutilmoqda. PIN'ni ekranga chiqar yoki havolani yubor.</p></div>
      )}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <AnimatePresence>
          {players.map((p) => (
            <motion.li key={p.id} layout initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 22 }}
              className={cn('relative flex min-w-0 items-center gap-3 rounded-2xl bg-white/12 p-2.5 pr-3', me?.id === p.id && 'ring-3 ring-sun', !p.connected && 'opacity-50')}>
              <Avatar name={p.avatar} className="size-12" />
              <span className="min-w-0 flex-1"><span className="block truncate font-bold">{p.nickname}</span>{isTeam && <span className="flex items-center gap-1.5 text-sm text-white/85"><i className="size-2.5 shrink-0 rounded-full" style={{ background: TEAMS[p.team].color }} />{TEAMS[p.team].name}</span>}</span>
              {isHost && me?.id !== p.id && <button type="button" onClick={() => act('kick', { playerId: p.id })} aria-label={`${p.nickname}ni chiqarish`} className="grid size-9 shrink-0 place-items-center rounded-lg text-white/70 hover:bg-white/15 hover:text-white"><X className="size-4" /></button>}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {isTeam && me && (
        <fieldset className="mt-7"><legend className="mb-3 text-lg font-bold">Jamoang</legend>
          <div className="flex flex-wrap gap-2.5">{state.teams.map(({ team }) => team).sort().map((t) => <button key={t} type="button" aria-pressed={me.team === t} onClick={() => me.team !== t && act('team', { team: t })} className={cn('min-h-12 rounded-2xl px-5 font-bold transition-transform', me.team === t ? 'scale-105 ring-3 ring-white' : 'opacity-75 hover:opacity-100')} style={{ background: TEAMS[t].color, color: TEAMS[t].ink }}>{TEAMS[t].name}</button>)}</div>
        </fieldset>
      )}

      <div className="sticky bottom-0 mt-auto pt-8 pb-3 text-center">
        {isHost
          ? <Button variant="accent" size="lg" icon={Rocket} loading={starting} disabled={players.length === 0 || !teamsReady || waitingRival} onClick={start} className="w-full sm:w-auto sm:min-w-80">{waitingRival ? 'Raqib kutilmoqda…' : !teamsReady && players.length > 0 ? "Ikki jamoada ham o'yinchi kerak" : 'Jangni boshlash'}</Button>
          : <p className="text-lg font-bold">Boshlovchi jangni boshlashini kutyapmiz…</p>}
      </div>
    </div>
  );
}
