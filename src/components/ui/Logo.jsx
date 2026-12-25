import { cn } from '@/lib/cn';

/** Belgi: savol pufagi ichida chaqmoq — bilim va jang */
export const LogoMark = ({ className = 'size-10' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden>
    <path d="M24 3c12.7 0 21 8 21 19s-8.300 19-21 19c-1.600 0-3.100-.1-4.500-.4L9 45.500l1.800-8.700C5.900 33.500 3 28.200 3 22 3 11 11.300 3 24 3Z" fill="#4C2FD0" />
    <path d="M24 2c12.700 0 21 7.700 21 18.300S36.700 38.500 24 38.500c-1.600 0-3.100-.1-4.500-.4L9.500 42.600l1.700-8.200C6 31.200 3 26.200 3 20.300 3 9.700 11.300 2 24 2Z" fill="#6C4AFF" />
    <path d="M27.800 7.500 14.500 22.300h7.600l-2.400 11.200 13.800-15.600h-8l2.300-10.400Z" fill="#FFD43B" />
  </svg>
);
export const Logo = ({ className, light }) => (
  <span className={cn('inline-flex items-center gap-2.5', className)}>
    <LogoMark />
    <span className={cn('font-display text-[15px] leading-[1.05] font-black tracking-tight', light ? 'text-white' : 'text-ink')}>BILIM<br /><span className={light ? 'text-sun' : 'text-brand-text'}>BATTLE</span></span>
  </span>
);
