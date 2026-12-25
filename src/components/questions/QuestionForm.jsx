'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ANSWER_STYLES, DIFFICULTIES, QUESTION_DIFFICULTIES } from '@/lib/constants';
import { bankQuestionSchema, questionSchema } from '@/lib/validations';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Form';
import { Notice } from '@/components/ui/Surface';

const EMPTY = { question: '', options: ['', '', '', ''], correctAnswer: 0, explanation: '', difficulty: 'medium' };

/** Savol tahriri. `bank` ({challenges, categories}) berilsa, joylashuv maydonlari ham chiqadi. */
export function QuestionForm({ question, bank, onSubmit, submitLabel = 'Saqlash' }) {
  const [error, setError] = useState('');
  const initial = { ...EMPTY, ...question };
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(bank ? bankQuestionSchema : questionSchema),
    defaultValues: { ...initial, correctAnswer: String(initial.correctAnswer), ...(bank && { challengeId: question?.challengeId ?? '', categoryId: question?.categoryId ?? '', status: question?.status ?? 'approved' }) },
  });
  const submit = async (values) => {
    setError('');
    try { await onSubmit(values); } catch (e) { setError(e.message); }
  };
  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="space-y-5">
      <Textarea label="Savol" rows={2} error={errors.question?.message} {...register('question')} />
      <fieldset>
        <legend className="mb-1.5 text-sm font-bold">Variantlar <span className="font-normal text-muted">(to'g'risini belgilang)</span></legend>
        <div className="space-y-2.5">
          {ANSWER_STYLES.map((s, i) => (
            <div key={s.letter} className="flex items-start gap-3">
              <label className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-2xl bg-surface-2 has-checked:bg-[#16a34a]">
                <input type="radio" value={String(i)} className="size-5 accent-white" aria-label={`${s.letter} varianti to'g'ri`} {...register('correctAnswer')} />
              </label>
              <Input className="flex-1" aria-label={`${s.letter} varianti`} placeholder={`${s.letter} varianti`} error={errors.options?.[i]?.message} {...register(`options.${i}`)} />
            </div>
          ))}
        </div>
        {(errors.options?.root ?? (!Array.isArray(errors.options) && errors.options))?.message && <p role="alert" className="mt-1.5 text-sm font-medium text-bad">{(errors.options.root ?? errors.options).message}</p>}
      </fieldset>
      <Textarea label="Izoh" rows={2} hint="Javobdan keyin o'yinchilarga ko'rsatiladi" error={errors.explanation?.message} {...register('explanation')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Qiyinlik" {...register('difficulty')}>{QUESTION_DIFFICULTIES.map((d) => <option key={d} value={d}>{DIFFICULTIES[d]}</option>)}</Select>
        {bank && <>
          <Select label="Holat" {...register('status')}><option value="approved">Tasdiqlangan</option><option value="draft">Qoralama</option></Select>
          <Select label="Challenge" {...register('challengeId')}><option value="">Biriktirilmagan</option>{bank.challenges.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</Select>
          <Select label="Kategoriya" {...register('categoryId')}><option value="">Tanlanmagan</option>{bank.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        </>}
      </div>
      <Notice>{error}</Notice>
      <Button type="submit" loading={isSubmitting} className="w-full">{submitLabel}</Button>
    </form>
  );
}
