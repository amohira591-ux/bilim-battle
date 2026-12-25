'use client';
import { useEffect, useState } from 'react';

/** Server soati bo'yicha qolgan millisekundlar */
export function useRemaining(endsAt, clockOffset) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!endsAt) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [endsAt]);
  return endsAt ? Math.max(0, Date.parse(endsAt) - (now + clockOffset)) : 0;
}
