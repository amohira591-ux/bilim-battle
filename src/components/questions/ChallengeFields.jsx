'use client';
import { ARTS, DIFFICULTIES } from '@/lib/constants';
import { cn } from '@/lib/cn';
import { ChallengeArt } from '@/components/challenge/ChallengeArt';
import { Input, Select, Textarea } from '@/components/ui/Form';

/** Challenge ma'lumotlari maydonlari: admin va boshlovchi formalarida umumiy */
export function ChallengeFields({ register, errors, categories, art }) {
  return (
    <>
      <Input label="Nomi" maxLength={80} error={errors.title?.message} {...register('title')} />
      <Textarea label="Tavsif" rows={2} error={errors.description?.message} {...register('description')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Kategoriya" error={errors.categoryId?.message} {...register('categoryId')}><option value="">Tanlanmagan</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        <Select label="Qiyinlik" {...register('difficulty')}>{Object.entries(DIFFICULTIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-bold">Muqova: {ARTS[art]}</legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {Object.entries(ARTS).map(([key, label]) => (
            <label key={key} className="cursor-pointer">
              <input type="radio" value={key} aria-label={label} className="peer sr-only" {...register('art')} />
              <ChallengeArt art={key} className={cn('aspect-[4/3] rounded-xl transition-shadow peer-focus-visible:outline-3 peer-focus-visible:outline-sky', art === key && 'shadow-[0_0_0_2px_var(--surface),0_0_0_5px_#6c4aff]')} />
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
