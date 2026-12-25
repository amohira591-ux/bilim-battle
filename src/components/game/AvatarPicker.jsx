'use client';
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';
import { AVATARS } from '@/lib/constants';
import { Avatar, avatarName } from './Avatar';

export function AvatarPicker({ value, onChange, name = 'avatar' }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold">Qahramoning: <span className="text-brand-text">{avatarName(value)}</span></legend>
      <div className="grid grid-cols-6 gap-2">
        {AVATARS.map((a) => (
          <motion.label key={a} whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.92 }} className="relative cursor-pointer">
            <input type="radio" name={name} value={a} checked={value === a} onChange={() => onChange(a)} aria-label={avatarName(a)} className="peer sr-only" />
            <Avatar name={a} className={cn('aspect-square size-auto w-full transition-shadow peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sky', value === a && 'shadow-[0_0_0_3px_var(--surface),0_0_0_6px_#6c4aff]')} />
          </motion.label>
        ))}
      </div>
    </fieldset>
  );
}
