'use client';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { CATEGORY_ICONS } from '@/lib/constants';
import { categorySchema } from '@/lib/validations';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { CategoryIcon } from '@/components/ui/Icon';
import { Confirm, Modal } from '@/components/ui/Modal';
import { Card, EmptyState } from '@/components/ui/Surface';
import { AdminTitle } from './AdminShell';
import { useAdminAction } from './useAdminAction';

export function CategoryManager({ categories }) {
  const act = useAdminAction();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const save = async (v) => {
    const isNew = editing === 'new';
    await act(isNew ? '/api/admin/categories' : `/api/admin/categories/${editing.id}`, { method: isNew ? 'POST' : 'PATCH', body: v }, 'Kategoriya saqlandi');
    setEditing(null);
  };
  return (
    <>
      <AdminTitle title="Kategoriyalar"><Button icon={Plus} onClick={() => setEditing('new')}>Yangi kategoriya</Button></AdminTitle>
      {categories.length === 0 && <EmptyState title="Kategoriya yo'q">Challenge'larni guruhlash uchun kategoriya qo'shing.</EmptyState>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Card as="li" key={c.id} className="flex items-center gap-4 p-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl text-white" style={{ background: c.color }}><CategoryIcon name={c.icon} className="size-6" /></span>
            <div className="min-w-0 flex-1"><h2 className="truncate font-bold">{c.name}</h2><p className="text-sm text-muted">{c.challengeCount} challenge, {c.questionCount} savol</p></div>
            <div className="flex"><Button variant="ghost" size="icon" aria-label={`${c.name}: tahrirlash`} onClick={() => setEditing(c)}><Pencil className="size-5" /></Button><Button variant="ghost" size="icon" aria-label={`${c.name}: o'chirish`} onClick={() => setDeleting(c)}><Trash2 className="size-5" /></Button></div>
          </Card>
        ))}
      </ul>
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === 'new' ? 'Yangi kategoriya' : 'Kategoriya tahriri'}><CategoryForm initial={editing === 'new' ? null : editing} onSubmit={save} /></Modal>
      <Confirm open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Kategoriya o'chirilsinmi?" onConfirm={() => act(`/api/admin/categories/${deleting.id}`, { method: 'DELETE' }, "Kategoriya o'chirildi").catch(() => {})}>«{deleting?.name}» ichidagi challenge va savollar o'chmaydi, faqat kategoriyasiz qoladi.</Confirm>
    </>
  );
}

function CategoryForm({ initial, onSubmit }) {
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(categorySchema), defaultValues: { name: initial?.name ?? '', icon: initial?.icon ?? 'sparkles', color: initial?.color ?? '#6C4AFF' } });
  const { icon, color } = useWatch({ control });
  return (
    <form noValidate onSubmit={(e) => handleSubmit(onSubmit)(e).catch(() => {})} className="space-y-5">
      <Input label="Nomi" maxLength={40} error={errors.name?.message} {...register('name')} />
      <Input label="Rang" type="color" inputClassName="!w-24 cursor-pointer !p-1.5" error={errors.color?.message} {...register('color')} />
      <fieldset><legend className="mb-2 text-sm font-bold">Belgi</legend><div className="flex flex-wrap gap-2">{CATEGORY_ICONS.map((name) => <label key={name} className="cursor-pointer"><input type="radio" value={name} aria-label={name} className="peer sr-only" {...register('icon')} /><span className={cn('grid size-12 place-items-center rounded-2xl peer-focus-visible:outline-3 peer-focus-visible:outline-sky', icon === name ? 'text-white' : 'bg-surface-2 text-muted')} style={icon === name ? { background: color } : undefined}><CategoryIcon name={name} className="size-5" /></span></label>)}</div></fieldset>
      <Button type="submit" size="lg" loading={isSubmitting} className="w-full">Saqlash</Button>
    </form>
  );
}
