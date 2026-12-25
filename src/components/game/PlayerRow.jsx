'use client';
import { useEffect, useRef } from 'react';
import { animate, motion } from 'framer-motion';
import { Flame, WifiOff } from 'lucide-react';
import { cn } from '@/lib/cn';
import { TEAMS } from '@/lib/constants';
import { Avatar } from './Avatar';

/** Ballni eski qiymatdan yangisiga sanab chiqadi */
export function Score({ value, from = value, className }) {
  const ref = useRef(null);
  const last = useRef(from);
  useEffect(() => {
    const controls = animate(last.current, value, { duration: 0.9, ease: 'easeOut', onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v).toLocaleString('ru-RU'); } });
    last.current = value;
    return () => controls.stop();
  }, [value]);
  return <span ref={ref} className={cn('tabular-nums', className)}>{from.toLocaleString('ru-RU')}</span>;
}

export function PlayerRow({ player: p, isMe, from }) {
  return (
    <motion.li layout transition={{ type: 'spring', stiffness: 280, damping: 28 }}
      className={cn('flex items-center gap-3 rounded-2xl px-3 py-2.5 sm:px-4', isMe ? 'bg-sun text-[#2A1E00]' : 'bg-white/10', p.left && 'opacity-50')}>
      <span className="w-7 text-center font-display font-extrabold tabular-nums">{p.rank}</span>
      <Avatar name={p.avatar} className="size-11" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-lg font-bold">{p.nickname}</span>
        {p.team !== null && <span className="flex items-center gap-1.5 text-sm"><i className="size-2.5 rounded-full" style={{ background: TEAMS[p.team].color }} />{TEAMS[p.team].name}</span>}
      </span>
      {p.streak >= 2 && <span className="flex items-center gap-1 rounded-full bg-[#ff7a1a] px-2 py-0.5 text-sm font-bold text-[#2A0E00]" title="Ketma-ket to'g'ri javoblar"><Flame className="size-4" aria-hidden />{p.streak}</span>}
      {!p.connected && !p.left && <WifiOff className="size-4 opacity-70" aria-label="Aloqa uzilgan" />}
      <Score value={p.score} from={from} className="font-display font-extrabold" />
    </motion.li>
  );
}

export function TeamBars({ teams }) {
  const max = Math.max(1, ...teams.map((t) => t.score));
  return (
    <ul className="space-y-3">
      {teams.map(({ team, score, members }) => (
        <motion.li layout key={team} className="relative overflow-hidden rounded-2xl bg-white/10">
          <motion.div className="absolute inset-y-0 left-0 w-full origin-left" style={{ background: TEAMS[team].color, opacity: 0.55 }} initial={{ scaleX: 0 }} animate={{ scaleX: score / max }} transition={{ duration: 0.8, ease: 'easeOut' }} />
          <div className="relative flex items-center gap-3 px-4 py-3 font-bold"><span className="text-lg">{TEAMS[team].name}</span><span className="text-sm font-medium text-white/85">{members} kishi</span><Score value={score} from={0} className="ml-auto font-display font-extrabold" /></div>
        </motion.li>
      ))}
    </ul>
  );
}
