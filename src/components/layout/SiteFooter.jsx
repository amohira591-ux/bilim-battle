import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';

const LINKS = [['/explore', "Challenge'lar"], ['/play', "O'yinga qo'shilish"], ['/host', "O'yin ochish"], ['/host/create', 'Challenge yaratish'], ['/login', 'Kirish']];

export const SiteFooter = () => (
  <footer className="mt-24 border-t border-line bg-surface pb-24 md:pb-0">
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
      <div><Logo /><p className="mt-3 text-muted">Bilimingni sinab ko'r. Raqiblaringni yeng!</p></div>
      <nav aria-label="Quyi havolalar" className="flex flex-wrap gap-x-6 gap-y-1">
        {LINKS.map(([href, label]) => <Link key={href} href={href} className="py-2 font-medium text-muted hover:text-brand-text">{label}</Link>)}
      </nav>
    </div>
  </footer>
);
