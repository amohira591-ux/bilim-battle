'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users } from 'lucide-react';
import { MODES } from '@/lib/constants';
import { api } from '@/services/http';
import { ChallengeArt } from '@/components/challenge/ChallengeArt';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Surface';

export function PublicRooms({ initial }) {
  const [rooms, setRooms] = useState(initial);
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') api('/api/rooms', { method: 'GET' }).then((r) => setRooms(r.rooms)).catch(() => {});
    }, 8000);
    return () => clearInterval(id);
  }, []);
  return (
    <section>
      <h2 className="mb-4 text-xl font-bold">Ochiq xonalar</h2>
      {rooms.length === 0
        ? <EmptyState avatar="tulki" title="Hozircha ochiq xona yo'q" action={<Button href="/host" variant="secondary">O'zim ochaman</Button>}>Birinchi bo'lib xona och yoki yolg'iz mashq qil.</EmptyState>
        : <ul className="space-y-3">{rooms.map((r) => (
            <li key={r.id}>
              <Link href={`/play?pin=${r.pin}`} className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-3 pr-5 shadow-soft transition-transform hover:-translate-y-0.5">
                <ChallengeArt art={r.challenge.art} className="h-16 w-24 shrink-0 rounded-2xl" />
                <span className="min-w-0 flex-1"><span className="block truncate font-bold">{r.challenge.title}</span><span className="text-sm text-muted">{MODES[r.mode].name}, PIN {r.pin}</span></span>
                <span className="flex items-center gap-1.5 font-bold text-muted tabular-nums"><Users className="size-4" aria-hidden />{r.players}/{r.maxPlayers}</span>
              </Link>
            </li>))}
          </ul>}
    </section>
  );
}
