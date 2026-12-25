'use client';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function ThemeToggle({ variant = 'ghost' }) {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('bb-theme', dark ? 'dark' : 'light'); } catch { /* saqlanmasa ham ishlaydi */ }
  };
  return (
    <Button variant={variant} size="icon" onClick={toggle} aria-label="Yorug' yoki tungi rejim">
      <Sun className="hidden size-5 dark:block" /><Moon className="size-5 dark:hidden" />
    </Button>
  );
}
