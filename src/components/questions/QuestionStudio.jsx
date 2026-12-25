'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Languages, ListChecks, Pencil, Plus, RefreshCw, Save, Sparkles, Trash2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ANSWER_STYLES, DIFFICULTIES } from '@/lib/constants';
import { aiFormSchema } from '@/lib/validations';
import { useQuestionGenerator } from '@/hooks/useQuestionGenerator';
import { Avatar } from '@/components/game/Avatar';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Badge, Card, DIFFICULTY_TONE, EmptyState, Notice } from '@/components/ui/Surface';
import { useToast } from '@/components/ui/Toast';
import { QuestionForm } from './QuestionForm';
import { SaveQuestions } from './SaveQuestions';

/** AI generator + tahrirlanadigan ko'rib chiqish. Admin va boshlovchi sahifalarida ishlatiladi. */
export function QuestionStudio({ categories, adminChallenges }) {
  const studio = useQuestionGenerator();
  const toast = useToast();
  const router = useRouter();
  const [editing, setEditing] = useState(null); // savol yoki 'new'
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, getValues, formState: { errors } } = useForm({
    resolver: zodResolver(aiFormSchema), defaultValues: { topic: '', count: 10, difficulty: 'mixed', instructions: '' },
  });
  const { drafts, progress } = studio;
  const approved = drafts.filter((q) => q.approved);

  const saveEdit = async (values) => {
    if (editing === 'new') studio.add(values);
    else studio.update(editing.id, values);
    setEditing(null);
  };
  const regenerate = (q) => studio.regenerate(q, drafts).catch((e) => toast.error(e.message));
  const saved = (result) => {
    setSaving(false);
    studio.clear();
    toast.success(`${result.saved} ta savol saqlandi${result.skipped ? `, ${result.skipped} tasi takror bo'lgani uchun o'tkazildi` : ''}`);
    if (result.href) router.push(result.href);
    router.refresh();
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[24rem_minmax(0,1fr)]">
      <Card as="form" noValidate onSubmit={handleSubmit((v) => studio.generate(v, drafts))} className="space-y-5 p-5 sm:p-7 xl:sticky xl:top-24">
        <Input label="Mavzu" placeholder="O'zbekiston tarixi" maxLength={200} error={errors.topic?.message} {...register('topic')} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Savollar soni" type="number" min={1} max={50} error={errors.count?.message} {...register('count')} />
          <Select label="Qiyinlik" {...register('difficulty')}>{Object.entries(DIFFICULTIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
        </div>
        <Textarea label="Qo'shimcha ko'rsatma (ixtiyoriy)" placeholder="Masalan: 7-sinf o'quvchilari uchun, sanalarsiz" error={errors.instructions?.message} {...register('instructions')} />
        <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium text-muted"><span className="flex items-center gap-1.5"><Languages className="size-4" aria-hidden />O'zbek tili (lotin)</span><span className="flex items-center gap-1.5"><ListChecks className="size-4" aria-hidden />4 variantli test</span></p>
        <Button type="submit" size="lg" icon={Sparkles} loading={Boolean(progress)} className="w-full">AI orqali yaratish</Button>
        <Button variant="secondary" icon={Plus} className="w-full" onClick={() => setEditing('new')}>Qo'lda qo'shish</Button>
      </Card>

      <section aria-live="polite" className="min-w-0 space-y-4">
        {progress && (
          <div className="bg-arena rounded-3xl p-6 text-white">
            <div className="flex items-center gap-4">
              <motion.div animate={{ rotate: [-6, 6, -6] }} transition={{ repeat: Infinity, duration: 1.4 }}><Avatar name="robot" className="size-14" /></motion.div>
              <div className="min-w-0 flex-1"><p className="text-lg font-bold">AI savol tuzmoqda…</p><p className="text-white/80 tabular-nums">{progress.done} / {progress.total} tayyor. Har bir savol tekshirilmoqda.</p></div>
              <Button variant="glass" size="sm" onClick={studio.cancel}>To'xtatish</Button>
            </div>
            <div className="relative mt-5 h-3 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.done}>
              <motion.div className="h-full origin-left rounded-full bg-sun" initial={{ scaleX: 0.03 }} animate={{ scaleX: Math.max(0.03, progress.done / progress.total) }} />
            </div>
          </div>
        )}
        <Notice>{studio.error}</Notice>
        {drafts.length === 0 && !progress && <EmptyState avatar="robot" title="Savollar shu yerda paydo bo'ladi">Har birini tahrirlashingiz, qayta yaratishingiz yoki o'chirishingiz mumkin. Faqat tasdiqlanganlari saqlanadi.</EmptyState>}
        {drafts.length > 0 && (
          <div className="sticky top-20 z-20 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-3 shadow-soft">
            <p className="mr-auto pl-2 font-bold">{approved.length} / {drafts.length} tasdiqlangan</p>
            <Button variant="ghost" size="sm" onClick={() => studio.approveAll(approved.length < drafts.length)}>{approved.length < drafts.length ? 'Hammasini tasdiqlash' : 'Tasdiqni olib tashlash'}</Button>
            <Button size="sm" icon={Save} disabled={approved.length === 0 || Boolean(progress)} onClick={() => setSaving(true)}>Saqlash</Button>
          </div>
        )}
        <AnimatePresence initial={false}>
          {drafts.map((q, i) => (
            <motion.div key={q.id} layout="position" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}>
              <Card as="article" className={cn('p-5 transition-opacity', (!q.approved || studio.regenerating === q.id) && 'opacity-60')}>
                <div className="flex items-start gap-3">
                  <h3 className="min-w-0 flex-1 text-lg leading-snug font-bold">{i + 1}. {q.question}</h3>
                  <Badge tone={DIFFICULTY_TONE[q.difficulty]}>{DIFFICULTIES[q.difficulty]}</Badge>
                </div>
                <ol className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options.map((option, n) => {
                    const correct = n === Number(q.correctAnswer);
                    return <li key={n} className={cn('flex items-center gap-2 rounded-xl px-3 py-2.5', correct ? 'bg-[#16a34a]/14 font-bold text-good' : 'bg-surface-2')}><span className="font-bold">{ANSWER_STYLES[n].letter}.</span><span className="min-w-0 flex-1 break-words">{option}</span>{correct && <Check className="size-4 shrink-0" aria-label="To'g'ri javob" />}</li>;
                  })}
                </ol>
                {q.explanation && <p className="mt-3 text-[15px] text-muted">{q.explanation}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-1 border-t border-line pt-3">
                  <Button variant={q.approved ? 'primary' : 'secondary'} size="sm" icon={Check} aria-pressed={q.approved} className="mr-auto" onClick={() => studio.update(q.id, { approved: !q.approved })}>{q.approved ? 'Tasdiqlangan' : 'Tasdiqlash'}</Button>
                  <Button variant="ghost" size="icon" aria-label="Tahrirlash" onClick={() => setEditing(q)}><Pencil className="size-5" /></Button>
                  {studio.canRegenerate && <Button variant="ghost" size="icon" aria-label="AI bilan qayta yaratish" loading={studio.regenerating === q.id} disabled={Boolean(studio.regenerating || progress)} onClick={() => regenerate(q)}>{studio.regenerating !== q.id && <RefreshCw className="size-5" />}</Button>}
                  <Button variant="ghost" size="icon" aria-label="O'chirish" onClick={() => studio.remove(q.id)}><Trash2 className="size-5" /></Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </section>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === 'new' ? 'Yangi savol' : 'Savolni tahrirlash'} wide>
        <QuestionForm question={editing === 'new' ? undefined : editing} onSubmit={saveEdit} />
      </Modal>
      <Modal open={saving} onClose={() => setSaving(false)} title={`${approved.length} ta savolni saqlash`}>
        <SaveQuestions questions={approved} topic={getValues('topic')} difficulty={getValues('difficulty')} categories={categories} adminChallenges={adminChallenges} onSaved={saved} />
      </Modal>
    </div>
  );
}
