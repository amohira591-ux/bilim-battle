'use client';
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { cn } from '@/lib/cn';
import { DIFFICULTIES } from '@/lib/constants';
import { Button } from '@/components/ui/Button';
import { Input, Segmented, Select } from '@/components/ui/Form';
import { CategoryIcon } from '@/components/ui/Icon';
import { EmptyState } from '@/components/ui/Surface';
import { ChallengeCard } from './ChallengeCard';

const normalize = (s) => s.toLowerCase().replace(/[ʻʼ‘’`']/g, '');
const SORTS = {
  popular: (a, b) => b.playCount - a.playCount,
  new: (a, b) => b.createdAt.localeCompare(a.createdAt),
};

export function Explorer({ challenges, categories }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [sort, setSort] = useState('popular');

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    return challenges
      .filter((c) => (!category || c.categoryId === category) && (!difficulty || c.difficulty === difficulty)
        && (!q || normalize(`${c.title} ${c.description} ${c.category?.name ?? ''}`).includes(q)))
      .sort(SORTS[sort]);
  }, [challenges, query, category, difficulty, sort]);
  const reset = () => { setQuery(''); setCategory(''); setDifficulty(''); };

  return (
    <>
      <div className="grid items-end gap-4 md:grid-cols-[1fr_12rem_auto]">
        <div className="relative">
          <Input type="search" label="Qidirish" placeholder="Masalan: tarix" value={query} onChange={(e) => setQuery(e.target.value)} inputClassName="pl-12" />
          <Search className="pointer-events-none absolute bottom-3.5 left-4 size-5 text-muted" aria-hidden />
        </div>
        <Select label="Qiyinlik" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option value="">Barchasi</option>{Object.entries(DIFFICULTIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </Select>
        <Segmented name="sort" label="Tartib" value={sort} onChange={setSort} options={[{ value: 'popular', label: 'Mashhur' }, { value: 'new', label: 'Yangi' }]} />
      </div>
      <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Kategoriya">
        {[{ id: '', name: 'Barchasi', icon: 'sparkles' }, ...categories].map((c) => (
          <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}
            className={cn('flex min-h-11 shrink-0 items-center gap-2 rounded-full border-2 px-4 text-[15px] font-bold transition-colors', category === c.id ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-muted hover:border-brand hover:text-ink')}>
            <CategoryIcon name={c.icon} className="size-4.5" />{c.name}
          </button>
        ))}
      </div>
      <p className="mt-6 mb-4 font-medium text-muted" aria-live="polite">{visible.length} ta challenge</p>
      {visible.length === 0
        ? <EmptyState title="Hech narsa topilmadi" action={<Button variant="secondary" onClick={reset}>Filtrlarni tozalash</Button>}>Boshqa so'z yozib ko'ring yoki filtrlarni olib tashlang.</EmptyState>
        : <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {visible.map((c) => <motion.div key={c.id} layout className="grid" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }}><ChallengeCard challenge={c} /></motion.div>)}
            </AnimatePresence>
          </motion.div>}
    </>
  );
}
