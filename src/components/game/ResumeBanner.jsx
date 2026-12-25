'use client';
import { RotateCcw, X } from 'lucide-react';
import { useStored } from '@/hooks/useStored';
import { Button } from '@/components/ui/Button';

/** Tugallanmagan o'yinga qaytish: oxirgi xona brauzerda eslab qolinadi */
export function ResumeBanner() {
  const [raw, setRaw] = useStored('bb-last-room');
  let room = null;
  try { room = JSON.parse(raw); } catch { /* buzilgan yozuv */ }
  if (!room?.roomId) return null;
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 rounded-3xl bg-brand/10 px-5 py-4">
      <p className="mr-auto min-w-0 font-medium"><span className="font-bold">{room.title}</span> o'yini hali davom etmoqda (PIN {room.pin}).</p>
      <Button href={`/game/${encodeURIComponent(room.roomId)}`} size="sm" icon={RotateCcw}>O'yinga qaytish</Button>
      <Button variant="ghost" size="icon" onClick={() => setRaw(null)} aria-label="Yopish"><X className="size-5" /></Button>
    </div>
  );
}
