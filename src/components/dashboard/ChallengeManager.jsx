'use client';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Database, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { challengeSchema } from '@/lib/validations';
import { DIFFICULTIES } from '@/lib/constants';
import { ChallengeArt } from '@/components/challenge/ChallengeArt';
import { ChallengeFields } from '@/components/questions/ChallengeFields';
import { Button } from '@/components/ui/Button';
import { Input, Switch } from '@/components/ui/Form';
import { Confirm, Modal } from '@/components/ui/Modal';
import { Badge, Card, EmptyState } from '@/components/ui/Surface';
import { AdminTitle } from './AdminShell';
import { useAdminAction } from './useAdminAction';

const values = (c) => ({ title: c?.title ?? '', description: c?.description ?? '', categoryId: c?.categoryId ?? '', difficulty: c?.difficulty ?? 'mixed', art: c?.art ?? 'spark', isPublished: c?.isPublished ?? false });

export function ChallengeManager({ challenges, categories }) {
  const act = useAdminAction();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const list = challenges.filter((c) => c.title.toLowerCase().includes(query.trim().toLowerCase()));
  const save = async (v) => {
    const isNew = editing === 'new';
    await act(isNew ? '/api/admin/challenges' : `/api/admin/challenges/${editing.id}`, { method: isNew ? 'POST' : 'PATCH', body: v }, isNew ? 'Challenge yaratildi' : "O'zgarishlar saqlandi");
    setEditing(null);
  };
  const toggle = (c) => act(`/api/admin/challenges/${c.id}`, { method: 'PATCH', body: { ...values(c), isPublished: !c.isPublished } }, c.isPublished ? 'Nashrdan olindi' : 'Nashr qilindi').catch(() => {});
  return (
    <>
      <AdminTitle title="Challenge'lar"><Button icon={Plus} onClick={() => setEditing('new')}>Yangi challenge</Button></AdminTitle>
      <Input type="search" aria-label="Qidirish" placeholder="Nomi bo'yicha qidirish" value={query} onChange={(e) => setQuery(e.target.value)} className="mb-5 max-w-md" />
      {list.length === 0 && <EmptyState title="Challenge topilmadi">Yangi challenge yarating yoki qidiruvni o'zgartiring.</EmptyState>}
      <ul className="grid gap-4 xl:grid-cols-2">
        {list.map((c) => (
          <Card as="li" key={c.id} className="flex flex-col overflow-hidden sm:flex-row">
            <ChallengeArt art={c.art} className="h-28 shrink-0 sm:h-auto sm:w-40" />
            <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2"><h2 className="min-w-0 text-lg leading-snug font-bold">{c.title}</h2><Badge tone={c.isPublished ? 'good' : 'neutral'}>{c.isPublished ? 'Nashrda' : 'Yopiq'}</Badge></div>
              <p className="mt-1 text-sm text-muted">{c.category?.name ?? 'Kategoriyasiz'}, {DIFFICULTIES[c.difficulty].toLowerCase()}. {c.questionCount} savol, {c.playCount} marta o'ynalgan.</p>
              <div className="mt-auto flex gap-1 pt-3">
                <Button href={`/admin/questions?challenge=${c.id}`} variant="ghost" size="sm" icon={Database} className="mr-auto -ml-3">Savollar</Button>
                <Button variant="ghost" size="icon" aria-label={c.isPublished ? 'Nashrdan olish' : 'Nashr qilish'} onClick={() => toggle(c)}>{c.isPublished ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</Button>
                <Button variant="ghost" size="icon" aria-label="Tahrirlash" onClick={() => setEditing(c)}><Pencil className="size-5" /></Button>
                <Button variant="ghost" size="icon" aria-label="O'chirish" onClick={() => setDeleting(c)}><Trash2 className="size-5" /></Button>
              </div>
            </div>
          </Card>
        ))}
      </ul>
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === 'new' ? 'Yangi challenge' : 'Challenge tahriri'}>
        <ChallengeForm initial={editing === 'new' ? null : editing} categories={categories} onSubmit={save} />
      </Modal>
      <Confirm open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Challenge o'chirilsinmi?" onConfirm={() => act(`/api/admin/challenges/${deleting.id}`, { method: 'DELETE' }, "Challenge o'chirildi").catch(() => {})}>«{deleting?.title}» va uning {deleting?.questionCount} ta savoli butunlay o'chadi. O'yin tarixi saqlanadi.</Confirm>
    </>
  );
}

function ChallengeForm({ initial, categories, onSubmit }) {
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(challengeSchema), defaultValues: values(initial) });
  const art = useWatch({ control, name: 'art' });
  return (
    <form noValidate onSubmit={(e) => handleSubmit(onSubmit)(e).catch(() => {})} className="space-y-5">
      <ChallengeFields register={register} errors={errors} categories={categories} art={art} />
      <Switch label="Nashr qilish" hint="Hamma foydalanuvchilarga ko'rinadi" {...register('isPublished')} />
      <Button type="submit" size="lg" loading={isSubmitting} className="w-full">Saqlash</Button>
    </form>
  );
}
