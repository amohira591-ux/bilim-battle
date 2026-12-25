'use client';
import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { Compass, Gamepad2, RotateCcw } from 'lucide-react';
import { TEAMS } from '@/lib/constants';
import { Button } from '@/components/ui/Button';
import { Avatar } from './Avatar';
import { Podium } from './Podium';
import { PlayerRow, Score, TeamBars } from './PlayerRow';

const COLORS = ['#6C4AFF', '#38BDF8', '#FFD43B', '#FF5C9A'];
const percent = (p, total) => Math.round(((p.correctCount ?? 0) / Math.max(1, total)) * 100);

export function FinalView({ state, me, isHost, act, game, play }) {
  const [busy, setBusy] = useState(false);
  const { players, totalQuestions, mode, teams } = state;
  const winner = players[0];
  const played = Boolean(winner) && players.some((p) => p.score > 0);
  const solo = mode === 'solo';

  useEffect(() => {
    if (!played) return;
    play('win');
    const burst = (x, angle) => confetti({ particleCount: 70, angle, spread: 60, origin: { x, y: 0.75 }, colors: COLORS, disableForReducedMotion: true });
    const timers = [200, 900, 1700].map((t) => setTimeout(() => { burst(0, 60); burst(1, 120); }, t));
    return () => timers.forEach(clearTimeout);
  }, [played, play]);

  const replay = async () => {
    setBusy(true);
    await act('replay');
    if (solo) await act('start');
    await game.refresh();
    setBusy(false);
  };
  const headline = !played ? "O'yin yakunlandi" : solo ? "Mashq yakunlandi!" : teams ? `${TEAMS[teams[0].team].name} g'olib!` : `${winner.nickname} g'olib!`;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-8 sm:px-6">
      <motion.h1 initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 16 }} className="mb-8 text-center font-display text-3xl font-black break-words text-sun sm:text-5xl">{headline}</motion.h1>
      {teams && played && <div className="mb-8"><TeamBars teams={teams} /></div>}
      {!solo && played && <Podium players={players} meId={me?.id} slow />}
      {me && (
        <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-3xl bg-white/20 text-center">
          {[["To'g'ri javob", `${percent(me, totalQuestions)}%`], [solo ? 'Topildi' : "O'rning", solo ? `${me.correctCount}/${totalQuestions}` : me.rank], ['Ball', <Score key="s" value={me.score} from={0} />]].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse bg-[#22135f] px-2 py-5"><dt className="text-sm text-white/85">{label}</dt><dd className="font-display text-2xl font-extrabold sm:text-3xl">{value}</dd></div>
          ))}
        </dl>
      )}
      {solo && me && <div className="mt-8 flex items-center justify-center gap-4"><Avatar name={me.avatar} className="size-20" /><p className="max-w-xs text-lg font-bold">{percent(me, totalQuestions) >= 80 ? "Zo'r natija! Endi do'stlaringni jangga chorla." : percent(me, totalQuestions) >= 50 ? "Yaxshi! Yana bir urinish bilan natijani oshirasan." : "Har bir xato yangi bilim. Yana urinib ko'r!"}</p></div>}
      {!solo && players.length > 0 && (
        <ul className="mt-8 space-y-2" aria-label="Barcha natijalar">
          {players.map((p) => <li key={p.id} className="flex items-center gap-2"><ul className="min-w-0 flex-1"><PlayerRow player={{ ...p, connected: true, streak: 0 }} isMe={p.id === me?.id} from={0} /></ul><span className="w-14 shrink-0 text-right font-bold tabular-nums" title="To'g'ri javoblar">{percent(p, totalQuestions)}%</span></li>)}
        </ul>
      )}
      <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
        {isHost && <Button variant="accent" size="lg" icon={RotateCcw} loading={busy} onClick={replay}>Yana o'ynash</Button>}
        {!isHost && <Button href="/play" variant="accent" size="lg" icon={Gamepad2}>Yangi o'yin</Button>}
        <Button href="/explore" variant="glass" size="lg" icon={Compass}>Challenge'lar</Button>
      </div>
      {!isHost && <p className="mt-5 text-center text-white/85">Boshlovchi yangi raund ochsa, shu sahifadan avtomatik qo'shilasan.</p>}
    </div>
  );
}
