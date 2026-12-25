'use client';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { challengeSchema } from '@/lib/validations';
import { api } from '@/services/http';
import { Button } from '@/components/ui/Button';
import { Select, Switch } from '@/components/ui/Form';
import { Notice } from '@/components/ui/Surface';
import { ChallengeFields } from './ChallengeFields';

/** Tasdiqlangan savollarni yangi yoki mavjud challenge'ga (admin uchun: savollar bankiga ham) saqlaydi */
export function SaveQuestions({ questions, topic, difficulty, categories, adminChallenges, onSaved }) {
  const isAdmin = Boolean(adminChallenges);
  const [target, setTarget] = useState('new');
  const [bankCategory, setBankCategory] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(challengeSchema),
    defaultValues: { title: topic.slice(0, 80), description: '', categoryId: '', difficulty, art: 'spark', isPublished: false },
  });
  const art = useWatch({ control, name: 'art' });
  const payload = questions.map(({ question, options, correctAnswer, explanation, difficulty: level }) => ({ question, options, correctAnswer: Number(correctAnswer), explanation, difficulty: level }));
  const source = questions.every((q) => q.source === 'manual') ? 'manual' : 'ai';

  const attempt = async (save) => {
    setBusy(true);
    setError('');
    try { onSaved(await save()); } catch (e) { setError(e.message); setBusy(false); }
  };
  const saveNew = (values) => attempt(async () => {
    if (!isAdmin) {
      const result = await api('/api/challenges', { body: { ...values, source, questions: payload } });
      return { ...result, href: `/host?challenge=${result.id}` };
    }
    const { id } = await api('/api/admin/challenges', { body: values });
    return api('/api/admin/questions', { body: { challengeId: id, categoryId: values.categoryId, source, questions: payload } });
  });
  const saveExisting = () => attempt(() => api('/api/admin/questions', {
    body: { challengeId: target === 'bank' ? null : target, categoryId: target === 'bank' ? bankCategory : adminChallenges.find((c) => c.id === target)?.categoryId ?? null, source, questions: payload },
  }));

  return (
    <div className="space-y-5">
      {isAdmin && (
        <Select label="Qayerga saqlansin?" value={target} onChange={(e) => setTarget(e.target.value)}>
          <option value="new">Yangi challenge</option><option value="bank">Faqat savollar banki</option>
          <optgroup label="Mavjud challenge'lar">{adminChallenges.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</optgroup>
        </Select>
      )}
      {target === 'new' ? (
        <form noValidate onSubmit={handleSubmit(saveNew)} className="space-y-5">
          <ChallengeFields register={register} errors={errors} categories={categories} art={art} />
          {isAdmin && <Switch label="Darhol nashr qilish" hint="Hamma foydalanuvchilarga ko'rinadi" {...register('isPublished')} />}
          <Notice>{error}</Notice>
          <Button type="submit" size="lg" icon={Save} loading={busy} className="w-full">Saqlash</Button>
        </form>
      ) : (
        <>
          {target === 'bank' && <Select label="Kategoriya" value={bankCategory} onChange={(e) => setBankCategory(e.target.value)}><option value="">Tanlanmagan</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>}
          <Notice>{error}</Notice>
          <Button size="lg" icon={Save} loading={busy} onClick={saveExisting} className="w-full">Saqlash</Button>
        </>
      )}
    </div>
  );
}
