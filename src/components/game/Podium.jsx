'use client';
import { motion } from 'framer-motion';
import { Crown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Avatar } from './Avatar';
import { Score } from './PlayerRow';

const PLACES = [
  { place: 2, height: 'h-24 sm:h-32', bg: 'linear-gradient(#EEF2FB,#AEB9D3)', delay: 0.25 },
  { place: 1, height: 'h-36 sm:h-48', bg: 'linear-gradient(#FFE27A,#F0AE00)', delay: 0.55 },
  { place: 3, height: 'h-16 sm:h-22', bg: 'linear-gradient(#F3B98A,#BD6E33)', delay: 0 },
];

/** Oltin, kumush, bronza. `slow` yakuniy sahnada bosqichma-bosqich ochadi. */
export function Podium({ players, meId, slow }) {
  return (
    <ol className="mx-auto flex w-full max-w-xl items-end justify-center gap-2 sm:gap-4">
      {PLACES.map(({ place, height, bg, delay }) => {
        const p = players[place - 1];
        if (!p) return <li key={place} className="flex-1" aria-hidden />;
        const wait = delay * (slow ? 2.6 : 1);
        return (
          <li key={place} className="flex min-w-0 flex-1 flex-col items-center">
            <motion.div initial={{ opacity: 0, y: 30, scale: 0.6 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: wait + 0.3, type: 'spring', stiffness: 260, damping: 18 }} className="flex w-full flex-col items-center">
              {place === 1 && <Crown className="mb-1 size-9 fill-sun text-sun" aria-hidden />}
              <Avatar name={p.avatar} className={cn(place === 1 ? 'size-20 sm:size-28' : 'size-16 sm:size-20', p.id === meId && 'ring-4 ring-sun')} />
              <p className="mt-2 w-full truncate text-center text-base font-bold sm:text-lg">{p.nickname}</p>
              <Score value={p.score} from={0} className="mb-2 text-sm font-bold text-white/90 sm:text-base" />
            </motion.div>
            <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: wait, type: 'spring', stiffness: 170, damping: 20 }} className={cn('grid w-full origin-bottom place-items-center rounded-t-2xl font-display text-4xl font-black text-[#2A1E00]', height)} style={{ background: bg }}>{p.rank}</motion.div>
          </li>
        );
      })}
    </ol>
  );
}
