import { useMemo, useSyncExternalStore } from 'react';

const subscribe = (cb) => { window.addEventListener('hashchange', cb); return () => window.removeEventListener('hashchange', cb); };
/** Manzil #/yo'l?parametr ko'rinishida: GitHub Pages'da sahifa yangilansa ham ishlaydi */
export const useHash = () => useSyncExternalStore(subscribe, () => location.hash.slice(1) || '/');
export const usePathname = () => useHash().split('?')[0];
export const useRouter = () => useMemo(() => ({
  push: (href) => { location.hash = href; }, replace: (href) => { location.replace(`#${href}`); }, refresh: () => {},
}), []);
