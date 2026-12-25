'use client';
import { useCallback, useSyncExternalStore } from 'react';

const EVENT = 'bb-storage';
const subscribe = (callback) => {
  window.addEventListener(EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener('storage', callback);
  };
};
const read = (key) => {
  try { return localStorage.getItem(key); } catch { return null; }
};

/** localStorage'dagi satr. Serverda va hydration paytida null qaytaradi. */
export function useStored(key) {
  const value = useSyncExternalStore(subscribe, () => read(key), () => null);
  const set = useCallback((next) => {
    try {
      if (next === null) localStorage.removeItem(key);
      else localStorage.setItem(key, next);
    } catch { /* maxfiy rejimda saqlab bo'lmasligi mumkin */ }
    window.dispatchEvent(new Event(EVENT));
  }, [key]);
  return [value, set];
}
