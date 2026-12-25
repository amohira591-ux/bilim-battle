'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Gamepad2, House, LogIn, LogOut, ShieldCheck, Swords } from 'lucide-react';
import { cn } from '@/lib/cn';
import { getBrowserSupabase } from '@/lib/supabase/browser';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { ThemeToggle } from './ThemeToggle';

const LINKS = [
  { href: '/', label: 'Bosh sahifa', icon: House, mobileOnly: true },
  { href: '/explore', label: "Challenge'lar", icon: Compass },
  { href: '/play', label: "O'ynash", icon: Gamepad2 },
  { href: '/host', label: "O'yin ochish", icon: Swords },
];
const isActive = (path, href) => (href === '/' ? path === '/' : path.startsWith(href));

export function SiteHeader({ profile }) {
  const path = usePathname();
  const signOut = async () => {
    await getBrowserSupabase().auth.signOut();
    // Chiqishdan keyin barcha server ma'lumotini tozalash uchun to'liq yuklash
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign('/');
  };
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="BILIM BATTLE bosh sahifa" className="mr-auto rounded-xl"><Logo /></Link>
          <nav aria-label="Asosiy" className="hidden items-center gap-1 md:flex">
            {LINKS.filter((l) => !l.mobileOnly).map((l) => (
              <Link key={l.href} href={l.href} aria-current={isActive(path, l.href) ? 'page' : undefined}
                className={cn('rounded-xl px-4 py-2.5 text-[15px] font-bold transition-colors', isActive(path, l.href) ? 'bg-brand/12 text-brand-text' : 'text-muted hover:bg-surface-2 hover:text-ink')}>{l.label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-1 md:ml-3">
            <ThemeToggle />
            {profile?.role === 'admin' && <Button href="/admin" variant="ghost" size="icon" aria-label="Admin paneli"><ShieldCheck className="size-5" /></Button>}
            {profile
              ? <Button variant="ghost" size="icon" onClick={signOut} aria-label={`Chiqish (${profile.displayName})`} title={`${profile.displayName} — chiqish`}><LogOut className="size-5" /></Button>
              : <Button href="/login" variant="secondary" size="sm" icon={LogIn}>Kirish</Button>}
          </div>
        </div>
      </header>
      <nav aria-label="Pastki menyu" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        {LINKS.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={isActive(path, href) ? 'page' : undefined}
            className={cn('flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold', isActive(path, href) ? 'text-brand-text' : 'text-muted')}>
            <span className={cn('grid h-7 w-12 place-items-center rounded-full transition-colors', isActive(path, href) && 'bg-brand/14')}><Icon className="size-5" aria-hidden /></span>{label}
          </Link>
        ))}
      </nav>
    </>
  );
}
