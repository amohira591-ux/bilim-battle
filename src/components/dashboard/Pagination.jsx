'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGE_SIZE } from '@/lib/constants';
import { Button } from '@/components/ui/Button';

export function Pagination({ page, count }) {
  const path = usePathname();
  const params = useSearchParams();
  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  if (pages === 1) return null;
  const href = (n) => { const next = new URLSearchParams(params); next.set('page', n); return `${path}?${next}`; };
  return (
    <nav aria-label="Sahifalar" className="mt-6 flex items-center justify-center gap-3">
      {page > 1 ? <Button href={href(page - 1)} variant="secondary" size="icon" aria-label="Oldingi"><ChevronLeft className="size-5" /></Button> : <span className="size-11" />}
      <span className="font-bold tabular-nums">{page} / {pages}</span>
      {page < pages ? <Button href={href(page + 1)} variant="secondary" size="icon" aria-label="Keyingi"><ChevronRight className="size-5" /></Button> : <span className="size-11" />}
    </nav>
  );
}
