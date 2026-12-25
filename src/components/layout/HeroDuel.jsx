'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { ANSWER_STYLES } from '@/lib/constants';
import { Avatar } from '@/components/game/Avatar';

const OPTIONS = ['Merkuriy', 'Venera', 'Yupiter', 'Mars'];
const RIVALS = [
  { avatar: 'bars', name: 'Kumush', scores: [2310, 3790] },
  { avatar: 'ajdar', name: 'Temur', scores: [2480, 2480] },
  { avatar: 'fazogir', name: 'Lola', scores: [1920, 3305] },
];

/** Bosh sahifadagi jonli namuna: savol, javob va reyting almashinuvi */
export function HeroDuel() {
  const [step, setStep] = useState(0); // 0 savol, 1 javob ochildi
  useEffect(() => {
    const id = setInterval(() => setStep((s) => 1 - s), 3200);
    return () => clearInterval(id);
  }, []);
  const ranking = [...RIVALS].sort((a, b) => b.scores[step] - a.scores[step]);
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-lg">
      <div className="rounded-[2rem] bg-white p-4 text-[#16103A] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.5)] sm:p-6">
        <div className="h-2.5 overflow-hidden rounded-full bg-[#EEF0FF]">
          <motion.div key={step} className="h-full origin-left rounded-full bg-sun" initial={{ scaleX: step ? 0.3 : 1 }} animate={{ scaleX: step ? 0 : 0.3 }} transition={{ duration: step ? 0.3 : 3.1, ease: 'linear' }} />
        </div>
        <p className="py-6 text-center text-xl leading-snug font-extrabold sm:text-2xl">Qaysi sayyora «Qizil sayyora» deb ataladi?</p>
        <div className="grid grid-cols-2 gap-2.5">
          {OPTIONS.map((label, i) => {
            const s = ANSWER_STYLES[i];
            return (
              <motion.div key={label} animate={{ opacity: step && i !== 3 ? 0.3 : 1, scale: step && i === 3 ? 1.04 : 1 }}
                className="flex min-h-14 items-center gap-2.5 rounded-2xl px-3 font-bold" style={{ background: s.bg, color: s.ink, boxShadow: `0 5px 0 ${s.edge}` }}>
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/25 text-sm">{step && i === 3 ? <Check className="size-4" /> : s.letter}</span>{label}
              </motion.div>
            );
          })}
        </div>
      </div>
      <div className="relative mx-3 -mt-1 rounded-b-[2rem] bg-[#120a38] p-3 pt-4 sm:mx-8">
        {ranking.map((r, i) => (
          <motion.div layout key={r.name} transition={{ type: 'spring', stiffness: 300, damping: 28 }} className="flex items-center gap-3 rounded-2xl px-2 py-1.5 text-white">
            <span className="w-4 text-center font-bold text-sun">{i + 1}</span><Avatar name={r.avatar} className="size-9" /><span className="font-bold">{r.name}</span>
            <span className="ml-auto font-bold tabular-nums">{r.scores[step]}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
