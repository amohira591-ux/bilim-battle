'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Clock, Layers, Lock, Play } from 'lucide-react';
import { DIFFICULTIES, estimateMinutes } from '@/lib/constants';
import { Badge, DIFFICULTY_TONE } from '@/components/ui/Surface';
import { ChallengeArt } from './ChallengeArt';

export function ChallengeCard({ challenge: c, priority }) {
  return (
    <motion.article whileHover={{ y: -6 }} whileTap={{ scale: 0.98 }} transition={{ type: 'spring', stiffness: 400, damping: 26 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-soft transition-shadow hover:shadow-lift">
      <div className="relative">
        <ChallengeArt art={c.art} className={priority ? 'aspect-[16/9]' : 'aspect-[16/8.500]'} />
        <span className="absolute right-4 -bottom-5 grid size-12 place-items-center rounded-2xl bg-sun text-[#2A1E00] shadow-[0_4px_0_#d9a800] transition-transform group-hover:scale-110"><Play className="size-5 fill-current" aria-hidden /></span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-1.5 pr-14">
          {c.category && <Badge>{c.category.name}</Badge>}
          <Badge tone={DIFFICULTY_TONE[c.difficulty]}>{DIFFICULTIES[c.difficulty]}</Badge>
          {!c.isPublished && <Badge tone="brand"><Lock className="size-3" aria-hidden />Shaxsiy</Badge>}
        </div>
        <h3 className="mt-3 text-xl leading-snug font-bold">
          <Link href={`/host?challenge=${c.id}`} className="after:absolute after:inset-0">{c.title}</Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-[15px] text-muted">{c.description}</p>
        <dl className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-sm font-medium text-muted">
          <div className="flex items-center gap-1.5"><Layers className="size-4" aria-hidden /><dt className="sr-only">Savollar</dt><dd>{c.questionCount} savol</dd></div>
          <div className="flex items-center gap-1.5"><Clock className="size-4" aria-hidden /><dt className="sr-only">Vaqt</dt><dd>~{estimateMinutes(c.questionCount)} daqiqa</dd></div>
          {c.playCount > 0 && <div className="flex items-center gap-1.5"><Play className="size-4" aria-hidden /><dt className="sr-only">O'ynalgan</dt><dd>{c.playCount} marta</dd></div>}
        </dl>
      </div>
    </motion.article>
  );
}
