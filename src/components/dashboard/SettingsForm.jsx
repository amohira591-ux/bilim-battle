'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { MODES } from '@/lib/constants';
import { settingsSchema } from '@/lib/validations';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Card, Notice } from '@/components/ui/Surface';
import { useAdminAction } from './useAdminAction';

const GAME = [
  ['defaultQuestionTime', 'Savol vaqti (soniya)'], ['defaultMaxPlayers', "Standart o'yinchilar soni"], ['maxPlayersLimit', 'Eng katta xona'],
  ['roomTtlMinutes', 'Xona muddati (daqiqa)'], ['revealSeconds', 'Javob ekrani (soniya)'], ['leaderboardSeconds', 'Reyting ekrani (soniya)'],
];

export function SettingsForm({ settings, hasAi }) {
  const act = useAdminAction();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(settingsSchema), defaultValues: settings });
  const number = (name, label, extra) => {
    const error = name.split('.').reduce((e, key) => e?.[key], errors)?.message;
    return <Input key={name} label={label} type="number" error={error} {...extra} {...register(name)} />;
  };
  return (
    <form noValidate onSubmit={(e) => handleSubmit((v) => act('/api/admin/settings', { method: 'PUT', body: v }, 'Sozlamalar saqlandi'))(e).catch(() => {})} className="space-y-6">
      <Card className="p-5 sm:p-7">
        <h2 className="text-xl font-bold">Ball hisoblash</h2><p className="mt-1 text-muted">To'g'ri javob: asosiy ball + tezlik bonusi × qolgan vaqt ulushi. Noto'g'ri javob: 0. Yangi xonalarga ta'sir qiladi.</p>
        <div className="mt-5 grid gap-x-8 gap-y-5 md:grid-cols-2">
          {Object.entries(MODES).map(([key, mode]) => <fieldset key={key}><legend className="mb-2 font-bold text-brand-text">{mode.name}</legend><div className="grid grid-cols-2 gap-3">{number(`scoring.${key}.base`, 'Asosiy ball')}{number(`scoring.${key}.speedBonus`, 'Tezlik bonusi')}</div></fieldset>)}
          <fieldset><legend className="mb-2 font-bold text-brand-text">Ketma-ketlik</legend><div className="grid grid-cols-2 gap-3">{number('scoring.streakBonus', 'Har biri uchun')}{number('scoring.streakMax', "Ko'pi bilan")}</div></fieldset>
        </div>
      </Card>
      <Card className="p-5 sm:p-7"><h2 className="text-xl font-bold">O'yin</h2><div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{GAME.map(([name, label]) => number(name, label))}</div></Card>
      <Card className="p-5 sm:p-7"><h2 className="text-xl font-bold">AI generator</h2>
        {!hasAi && <Notice className="mt-4">Serverda GEMINI_API_KEY sozlanmagan, shu sabab AI generator ishlamaydi.</Notice>}
        <div className="mt-5 max-w-sm">{number('aiDailyLimit', "Kunlik so'rovlar limiti", { hint: "Butun platforma uchun. Bitta so'rov 8 tagacha savol yaratadi." })}</div>
      </Card>
      <Button type="submit" size="lg" icon={Save} loading={isSubmitting}>Saqlash</Button>
    </form>
  );
}
