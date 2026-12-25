import { LoaderCircle, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Avatar } from '@/components/game/Avatar';

export const Card = ({ className, as: Tag = 'div', ...props }) => (
  <Tag className={cn('rounded-3xl border border-line bg-surface shadow-soft', className)} {...props} />
);

const TONES = {
  neutral: 'bg-surface-2 text-muted', brand: 'bg-brand/12 text-brand-text', good: 'bg-[#16a34a]/14 text-good',
  bad: 'bg-[#e11d48]/12 text-bad', sun: 'bg-sun text-[#2A1E00]',
};
export const Badge = ({ tone = 'neutral', className, ...props }) => (
  <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap', TONES[tone], className)} {...props} />
);
export const DIFFICULTY_TONE = { easy: 'good', medium: 'sun', hard: 'bad', mixed: 'brand' };

export const Skeleton = ({ className }) => <div aria-hidden className={cn('animate-pulse rounded-3xl bg-surface-2', className)} />;

export const Loading = ({ label = 'Yuklanmoqda…', className }) => (
  <div role="status" className={cn('flex items-center justify-center gap-3 py-16 font-medium text-muted', className)}>
    <LoaderCircle className="size-6 animate-spin text-brand" aria-hidden />{label}
  </div>
);

export function EmptyState({ title, children, action, avatar = 'boyqush' }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-line px-6 py-12 text-center">
      <Avatar name={avatar} className="size-20" />
      <h3 className="mt-5 text-xl font-bold">{title}</h3>
      {children && <p className="mt-2 max-w-md text-muted">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Notice({ tone = 'bad', children, className }) {
  if (!children) return null;
  return (
    <div role="alert" className={cn('flex items-start gap-3 rounded-2xl px-4 py-3 text-[15px] font-medium', tone === 'bad' ? 'bg-[#e11d48]/10 text-bad' : 'bg-brand/10 text-brand-text', className)}>
      <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden /><span className="min-w-0">{children}</span>
    </div>
  );
}
