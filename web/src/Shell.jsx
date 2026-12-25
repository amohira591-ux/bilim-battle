import { Compass, Gamepad2, House, Swords, Users } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Container } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { EmptyState, Loading } from '@/components/ui/Surface';

const LINKS = [['/', 'Bosh sahifa', House, 'Bosh'], ['/duel', '1 ga 1', Swords, '1 ga 1'], ['/play', 'PIN bilan kirish', Gamepad2, 'PIN'], ['/host', "O'yin ochish", Users, 'Ochish'], ['/explore', "Challenge'lar", Compass, 'Mavzular']];

export function Shell({ path, children }) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-bg/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
          <a href="#/" aria-label="BILIM BATTLE bosh sahifa" className="mr-auto rounded-xl"><Logo /></a>
          <nav aria-label="Asosiy" className="hidden items-center gap-1 md:flex">
            {LINKS.slice(1).map(([href, label]) => <a key={href} href={`#${href}`} aria-current={path === href ? 'page' : undefined} className={cn('rounded-xl px-4 py-2.5 text-[15px] font-bold transition-colors', path === href ? 'bg-brand/12 text-brand-text' : 'text-muted hover:bg-surface-2 hover:text-ink')}>{label}</a>)}
          </nav>
          <ThemeToggle />
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-24 border-t border-line bg-surface pb-24 md:pb-0">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><Logo /><p className="mt-3 text-muted">Bilimingni sinab ko'r. Raqiblaringni yeng!</p></div>
      </footer>
      <nav aria-label="Pastki menyu" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        {LINKS.map(([href, , Icon, label]) => (
          <a key={href} href={`#${href}`} aria-current={path === href ? 'page' : undefined} className={cn('flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-bold', path === href ? 'text-brand-text' : 'text-muted')}>
            <span className={cn('grid h-7 w-12 place-items-center rounded-full', path === href && 'bg-brand/14')}><Icon className="size-5" aria-hidden /></span>{label}
          </a>
        ))}
      </nav>
    </>
  );
}
export const Waiting = () => <Loading className="min-h-[60vh]" />;
export const Failed = ({ error, retry }) => <Container className="pt-12"><EmptyState avatar="fazogir" title="Sahifa ochilmadi" action={<Button onClick={retry}>Qayta urinish</Button>}>{error.message}</EmptyState></Container>;
