'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronsLeft, Database, House, LayoutDashboard, Layers, Menu, Settings, Sparkles, Swords, Tags, Users } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useStored } from '@/hooks/useStored';
import { Button } from '@/components/ui/Button';
import { Logo, LogoMark } from '@/components/ui/Logo';
import { Modal } from '@/components/ui/Modal';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

const LINKS = [
  ['/admin', 'Umumiy', LayoutDashboard], ['/admin/challenges', "Challenge'lar", Layers], ['/admin/ai', 'AI generator', Sparkles], ['/admin/questions', 'Savollar banki', Database],
  ['/admin/categories', 'Kategoriyalar', Tags], ['/admin/players', "O'yinchilar", Users], ['/admin/sessions', "O'yin sessiyalari", Swords], ['/admin/settings', 'Sozlamalar', Settings],
];

function Links({ path, compact, onNavigate }) {
  return LINKS.map(([href, label, Icon]) => {
    const active = href === '/admin' ? path === href : path.startsWith(href);
    return (
      <Link key={href} href={href} onClick={onNavigate} title={label} aria-current={active ? 'page' : undefined}
        className={cn('flex min-h-12 items-center gap-3 rounded-2xl px-3.5 font-bold transition-colors', active ? 'bg-brand text-white' : 'text-muted hover:bg-surface-2 hover:text-ink')}>
        <Icon className="size-5 shrink-0" aria-hidden /><span className={cn('truncate', compact)}>{label}</span>
      </Link>
    );
  });
}

export function AdminShell({ profile, children }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [stored, setStored] = useStored('bb-sidebar');
  // Planshetda doim ixcham, desktopda foydalanuvchi tanlaydi
  const collapsed = stored === 'collapsed';
  const label = collapsed ? 'hidden' : 'hidden lg:inline';
  return (
    <div className="min-h-dvh md:flex">
      <aside className={cn('sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-surface p-4 md:flex', collapsed ? 'w-20' : 'w-20 lg:w-64')}>
        <Link href="/admin" aria-label="Admin bosh sahifasi" className="mb-7 flex h-10 items-center rounded-xl"><Logo className={collapsed ? 'hidden' : 'hidden lg:inline-flex'} /><LogoMark className={cn('mx-auto size-10', !collapsed && 'lg:hidden')} /></Link>
        <nav aria-label="Admin" className="flex flex-1 flex-col gap-1 overflow-y-auto"><Links path={path} compact={label} /></nav>
        <div className={cn('flex flex-col items-center gap-1 border-t border-line pt-3', !collapsed && 'lg:flex-row')}>
          <Button href="/" variant="ghost" size="icon" aria-label="Saytga qaytish"><House className="size-5" /></Button><ThemeToggle />
          <Button variant="ghost" size="icon" className={cn('hidden lg:inline-flex', !collapsed && 'lg:ml-auto')} aria-label={collapsed ? 'Menyuni yoyish' : "Menyuni yig'ish"} onClick={() => setStored(collapsed ? null : 'collapsed')}><ChevronsLeft className={cn('size-5 transition-transform', collapsed && 'rotate-180')} /></Button>
        </div>
      </aside>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface px-4 md:hidden">
        <Link href="/admin"><Logo /></Link><div className="flex"><ThemeToggle /><Button variant="ghost" size="icon" aria-label="Menyu" onClick={() => setOpen(true)}><Menu className="size-6" /></Button></div>
      </header>
      <Modal open={open} onClose={() => setOpen(false)} title={profile.displayName}><nav aria-label="Admin menyusi" className="flex flex-col gap-1"><Links path={path} onNavigate={() => setOpen(false)} /><Link href="/" className="flex min-h-12 items-center gap-3 rounded-2xl px-3.5 font-bold text-muted"><House className="size-5" aria-hidden />Saytga qaytish</Link></nav></Modal>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9"><div className="mx-auto max-w-6xl">{children}</div></main>
    </div>
  );
}

export const AdminTitle = ({ title, children }) => (
  <div className="mb-7 flex flex-wrap items-center justify-between gap-4"><h1 className="font-display text-2xl font-extrabold sm:text-3xl">{title}</h1><div className="flex flex-wrap gap-2.5">{children}</div></div>
);
