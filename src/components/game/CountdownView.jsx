'use client';
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useRemaining } from '@/hooks/useRemaining';

export function CountdownView({ state, game, play }) {
  const seconds = Math.ceil(useRemaining(state.phaseEndsAt, game.clockOffset) / 1000);
  const label = seconds > 3 ? 'Tayyormisan?' : seconds > 0 ? seconds : 'Olg\'a!';
  useEffect(() => { if (seconds <= 3) play(seconds > 0 ? 'tick' : 'go'); }, [seconds, play]);
  return (
    <div className="grid flex-1 place-content-center overflow-hidden px-4 text-center" role="timer">
      <AnimatePresence mode="popLayout"><motion.p key={label} initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className={`font-display font-black text-sun ${typeof label === 'number' ? 'text-[10rem] leading-none sm:text-[14rem]' : 'text-4xl sm:text-6xl'}`}>{label}</motion.p></AnimatePresence>
    </div>
  );
}
