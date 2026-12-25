'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Swords } from 'lucide-react';
import { joinSchema } from '@/lib/validations';
import { api } from '@/services/http';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Card, Notice } from '@/components/ui/Surface';
import { AvatarPicker } from './AvatarPicker';

export function JoinForm({ initialPin }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const { register, control, handleSubmit, setError: setFieldError, formState: { errors, isSubmitting, isSubmitSuccessful } } = useForm({
    resolver: zodResolver(joinSchema), defaultValues: { pin: initialPin, nickname: '', avatar: 'bars' },
  });
  const submit = async (values) => {
    setError('');
    try {
      const { roomId } = await api('/api/rooms/join', { body: values });
      router.push(`/game/${roomId}`);
    } catch (e) {
      if (e.code === 'NICKNAME_TAKEN') setFieldError('nickname', { message: e.message }, { shouldFocus: true });
      else if (e.code === 'ROOM_NOT_FOUND') setFieldError('pin', { message: e.message }, { shouldFocus: true });
      else setError(e.message);
      throw e;
    }
  };
  return (
    <Card as="form" noValidate onSubmit={(e) => handleSubmit(submit)(e).catch(() => {})} className="space-y-6 p-5 sm:p-8">
      <Input label="O'yin PIN kodi" inputMode="numeric" autoComplete="off" maxLength={7} placeholder="000000" autoFocus={!initialPin}
        inputClassName="h-20 text-center font-display text-3xl font-extrabold tracking-[0.18em] sm:text-4xl" error={errors.pin?.message} {...register('pin')} />
      <Input label="Taxallus" placeholder="Masalan: Alp" autoComplete="nickname" maxLength={16} autoFocus={Boolean(initialPin)} error={errors.nickname?.message} {...register('nickname')} />
      <Controller control={control} name="avatar" render={({ field }) => <AvatarPicker value={field.value} onChange={field.onChange} />} />
      <Notice>{error}</Notice>
      <Button type="submit" size="lg" icon={Swords} loading={isSubmitting || isSubmitSuccessful} className="w-full">Jangga kirish</Button>
    </Card>
  );
}
