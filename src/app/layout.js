import { Onest, Unbounded } from 'next/font/google';
import { Providers } from '@/components/layout/Providers';
import '@/styles/globals.css';

const onest = Onest({ subsets: ['latin', 'latin-ext'], variable: '--font-onest', display: 'swap' });
const unbounded = Unbounded({ subsets: ['latin', 'latin-ext'], variable: '--font-unbounded', display: 'swap' });

export const metadata = {
  title: { default: "BILIM BATTLE — Bilimingni sinab ko'r. Raqiblaringni yeng!", template: '%s — BILIM BATTLE' },
  description: "Do'stlaring bilan real vaqtda viktorina jangi. PIN kirit, avatar tanla va g'alaba qozon.",
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#6C4AFF' };

// Sahifa chizilishidan oldin mavzuni qo'yadi (miltillash bo'lmaydi)
const themeScript = `try{var t=localStorage.getItem('bb-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="uz-Latn" className={`${onest.variable} ${unbounded.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="min-h-dvh overflow-x-clip"><Providers>{children}</Providers></body>
    </html>
  );
}
