import Link from 'next/link';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

const VARIANTS = {
  primary: 'press bg-brand text-white [--edge:#4c2fd0]',
  accent: 'press bg-sun text-[#2A1E00] [--edge:#d9a800]',
  secondary: 'press bg-surface text-ink border-2 border-line [--edge:var(--line)]',
  danger: 'press bg-[#D9234E] text-white [--edge:#98122f]',
  glass: 'bg-white/12 text-white hover:bg-white/20 transition-colors border border-white/20',
  ghost: 'text-muted hover:text-ink hover:bg-surface-2 transition-colors',
};
const SIZES = {
  sm: 'min-h-10 px-3.5 text-sm rounded-xl gap-1.5 [--edge-size:3px]',
  md: 'min-h-12 px-5 text-[15px] rounded-2xl gap-2',
  lg: 'min-h-14 px-7 text-lg rounded-2xl gap-2.5 [--edge-size:6px]',
  icon: 'size-11 rounded-xl [--edge-size:3px]',
};

export function Button({ variant = 'primary', size = 'md', href, loading, disabled, icon: Icon, className, children, type = 'button', ...props }) {
  const classes = cn('inline-flex shrink-0 items-center justify-center font-bold whitespace-nowrap select-none disabled:opacity-55', VARIANTS[variant], SIZES[size], className);
  const content = (
    <>
      {loading ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : Icon && <Icon className="size-5 shrink-0" aria-hidden />}
      {children}
    </>
  );
  if (href) return <Link href={href} className={classes} {...props}>{content}</Link>;
  return <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>{content}</button>;
}
