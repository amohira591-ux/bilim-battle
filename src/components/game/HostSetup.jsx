'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Gauge, Layers, Rocket, Search, Swords, Target, Trash2, Users } from 'lucide-react';
import { cn } from '@/lib/cn';
import { DIFFICULTIES, MODES, estimateMinutes } from '@/lib/constants';
import { createRoomSchema } from '@/lib/validations';
import { api } from '@/services/http';
import { ChallengeArt } from '@/components/challenge/ChallengeArt';
import { Button } from '@/components/ui/Button';
import { Input, Segmented, Switch } from '@/components/ui/Form';
import { Confirm, Modal } from '@/components/ui/Modal';
import { Badge, Card, EmptyState, Notice } from '@/components/ui/Surface';
import { useToast } from '@/components/ui/Toast';
import { AvatarPicker } from './AvatarPicker';

const MODE_ICONS = { classic: Swords, speed: Gauge, team: Users, solo: Target };

export function HostSetup({ challenges, defaults, profile, initialId, initialMode = 'classic' }) {
  const router = useRouter();
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState('');
  const { register, control, handleSubmit, setValue, formState: { errors, isSubmitting, isSubmitSuccessful } } = useForm({
    resolver: zodResolver(createRoomSchema),
    defaultValues: {
      challengeId: challenges.find((c) => c.id === initialId)?.id ?? challenges[0]?.id,
      mode: initialMode, visibility: 'private', maxPlayers: defaults.maxPlayers, questionTime: defaults.questionTime, questionCount: 10, teamCount: 2,
      randomQuestions: true, randomAnswers: true, player: initialMode === 'solo' ? { nickname: '', avatar: 'tulki' } : null,
    },
  });
  const v = useWatch({ control });
  const selected = challenges.find((c) => c.id === v.challengeId);
  const isSolo = v.mode === 'solo';
  const plays = isSolo || Boolean(v.player);

  if (!selected) {
    return <EmptyState title="Challenge topilmadi" action={<Button href="/host/create">Challenge yaratish</Button>}>Boshlang'ich savollar hali yuklanmagan ko'rinadi. O'z challenge'ingni yaratib boshlashing mumkin.</EmptyState>;
  }
  const setMode = (mode) => {
    setValue('mode', mode);
    if (mode === 'solo' && !v.player) setValue('player', { nickname: profile?.displayName.slice(0, 16) ?? '', avatar: 'tulki' });
  };
  const submit = async (values) => {
    setError('');
    try {
      const { roomId } = await api('/api/rooms', { body: { ...values, questionCount: Math.min(values.questionCount, selected.questionCount) } });
      router.push(`/game/${roomId}`);
    } catch (e) {
      setError(e.message);
      throw e;
    }
  };

  return (
    <form noValidate onSubmit={(e) => handleSubmit(submit)(e).catch(() => {})} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="space-y-8">
        <Card className="overflow-hidden sm:flex">
          <ChallengeArt art={selected.art} className="h-40 sm:h-auto sm:w-56 sm:shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col items-start p-5 sm:p-6">
            <h2 className="text-2xl font-bold">{selected.title}</h2>
            <p className="mt-1 text-muted">{selected.description}</p>
            <p className="mt-3 text-sm font-medium text-muted">{selected.questionCount} savol, {DIFFICULTIES[selected.difficulty].toLowerCase()} daraja</p>
            <Button variant="secondary" size="sm" className="mt-4" icon={Layers} onClick={() => setPicking(true)}>Boshqasini tanlash</Button>
          </div>
        </Card>
        <fieldset>
          <legend className="mb-3 text-xl font-bold">O'yin rejimi</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(MODES).map(([key, mode]) => {
              const Icon = MODE_ICONS[key];
              const active = v.mode === key;
              return (
                <label key={key} className="cursor-pointer">
                  <input type="radio" name="mode" className="peer sr-only" checked={active} onChange={() => setMode(key)} />
                  <span className={cn('flex h-full gap-4 rounded-3xl border-2 p-4 transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-sky', active ? 'border-brand bg-brand/8' : 'border-line bg-surface hover:border-brand/50')}>
                    <span className={cn('grid size-12 shrink-0 place-items-center rounded-2xl transition-colors', active ? 'bg-brand text-white' : 'bg-surface-2 text-muted')}><Icon className="size-6" aria-hidden /></span>
                    <span><span className="block font-bold">{mode.name}</span><span className="mt-0.5 block text-sm text-muted">{mode.description}</span></span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        {!isSolo && <Switch label="Men ham o'ynayman" hint="O'chirilgan bo'lsa, ekraning doska vazifasini bajaradi" checked={plays} onChange={(e) => setValue('player', e.target.checked ? { nickname: profile?.displayName.slice(0, 16) ?? '', avatar: 'tulki' } : null)} />}
        {plays && v.player && (
          <Card className="space-y-5 p-5 sm:p-6">
            <Input label="Taxallus" maxLength={16} autoComplete="nickname" error={errors.player?.nickname?.message} {...register('player.nickname')} />
            <Controller control={control} name="player.avatar" render={({ field }) => <AvatarPicker name="host-avatar" value={field.value} onChange={field.onChange} />} />
          </Card>
        )}
      </div>

      <Card className="space-y-5 p-5 sm:p-7 lg:sticky lg:top-24">
        <h2 className="text-xl font-bold">Sozlamalar</h2>
        <Controller control={control} name="questionTime" render={({ field }) => (
          <Segmented name="time" label="Bitta savolga vaqt" value={Number(field.value)} onChange={field.onChange} options={[...new Set([10, 20, 30, 60, defaults.questionTime])].sort((a, b) => a - b).map((s) => ({ value: s, label: `${s} s` }))} />)} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Savollar soni" type="number" min={1} max={Math.min(50, selected.questionCount)} hint={`${selected.questionCount} tagacha`} error={errors.questionCount?.message} {...register('questionCount')} />
          {!isSolo && <Input label="O'yinchilar" type="number" min={1} max={defaults.maxPlayersLimit} hint={`${defaults.maxPlayersLimit} tagacha`} error={errors.maxPlayers?.message} {...register('maxPlayers')} />}
        </div>
        {v.mode === 'team' && <Controller control={control} name="teamCount" render={({ field }) => <Segmented name="teams" label="Jamoalar soni" value={field.value} onChange={field.onChange} options={[2, 3, 4].map((n) => ({ value: n, label: String(n) }))} />} />}
        {!isSolo && <Controller control={control} name="visibility" render={({ field }) => <Segmented name="visibility" label="Kim qo'shila oladi" value={field.value} onChange={field.onChange} options={[{ value: 'private', label: 'PIN bilganlar' }, { value: 'public', label: 'Hamma' }]} />} />}
        <div className="space-y-1">
          <Switch label="Savollarni aralashtirish" {...register('randomQuestions')} />
          <Switch label="Javoblarni aralashtirish" {...register('randomAnswers')} />
        </div>
        <Notice>{error}</Notice>
        <Button type="submit" size="lg" icon={Rocket} loading={isSubmitting || isSubmitSuccessful} className="w-full">{isSolo ? 'Mashqni boshlash' : 'Xona ochish'}</Button>
        <p className="text-center text-sm text-muted">Taxminan {estimateMinutes(Math.min(Number(v.questionCount) || 1, selected.questionCount), Number(v.questionTime))} daqiqa davom etadi</p>
      </Card>

      <Modal open={picking} onClose={() => setPicking(false)} title="Challenge tanlash" wide>
        <Picker challenges={challenges} profile={profile} value={v.challengeId} onPick={(id) => { setValue('challengeId', id); setPicking(false); }} />
      </Modal>
    </form>
  );
}

function Picker({ challenges, profile, value, onPick }) {
  const router = useRouter();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [deleting, setDeleting] = useState(null);
  const list = challenges.filter((c) => c.title.toLowerCase().includes(query.trim().toLowerCase()));
  const remove = async () => {
    try {
      await api(`/api/challenges/${deleting.id}`, { method: 'DELETE' });
      toast.success("Challenge o'chirildi");
      router.refresh();
    } catch (e) { toast.error(e.message); }
  };
  return (
    <>
      <div className="relative">
        <Input type="search" aria-label="Qidirish" placeholder="Nomi bo'yicha qidirish" value={query} onChange={(e) => setQuery(e.target.value)} inputClassName="pl-12" />
        <Search className="pointer-events-none absolute top-3.5 left-4 size-5 text-muted" aria-hidden />
      </div>
      <ul className="mt-4 space-y-2">
        {list.map((c) => (
          <li key={c.id} className="flex items-center gap-2">
            <button type="button" onClick={() => onPick(c.id)} aria-pressed={c.id === value}
              className={cn('flex min-w-0 flex-1 items-center gap-4 rounded-2xl border-2 p-2.5 text-left transition-colors', c.id === value ? 'border-brand bg-brand/8' : 'border-transparent hover:bg-surface-2')}>
              <ChallengeArt art={c.art} className="h-14 w-20 shrink-0 rounded-xl" />
              <span className="min-w-0 flex-1"><span className="block truncate font-bold">{c.title}</span><span className="text-sm text-muted">{c.questionCount} savol</span></span>
              {!c.isPublished && <Badge tone="brand">Meniki</Badge>}
            </button>
            {!c.isPublished && c.ownerId === profile?.id && <Button variant="ghost" size="icon" aria-label={`${c.title}: o'chirish`} onClick={() => setDeleting(c)}><Trash2 className="size-5" /></Button>}
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="py-10 text-center text-muted">Bunday nomli challenge yo'q.</p>}
      <Confirm open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={remove} title="Challenge o'chirilsinmi?">«{deleting?.title}» va uning barcha savollari butunlay o'chadi.</Confirm>
    </>
  );
}
