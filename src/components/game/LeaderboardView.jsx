'use client';
import { useEffect, useState } from 'react';
import { Podium } from './Podium';
import { PlayerRow, TeamBars } from './PlayerRow';

export function LeaderboardView({ state, me }) {
  // Avval oldingi tartib ko'rinadi, so'ng yangi ballar bilan qayta saralanadi
  const [settled, setSettled] = useState(false);
  useEffect(() => { const id = setTimeout(() => setSettled(true), 500); return () => clearTimeout(id); }, []);
  const before = (p) => p.score - (p.result?.points ?? 0);
  const ordered = settled ? state.players : [...state.players].sort((a, b) => before(b) - before(a));
  const rest = ordered.slice(state.players.length > 3 ? 3 : 0, 8);
  const meOutside = me && !ordered.slice(0, 8).some((p) => p.id === me.id);
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-6 sm:px-6">
      <h1 className="mb-6 text-center font-display text-3xl font-extrabold sm:text-4xl">Reyting</h1>
      {state.teams && <div className="mb-7"><TeamBars teams={state.teams} /></div>}
      {state.players.length > 3 && !state.teams && <div className="mb-3"><Podium players={state.players} meId={me?.id} /></div>}
      <ul className="space-y-2">
        {(state.teams ? ordered.slice(0, 6) : rest).map((p) => <PlayerRow key={p.id} player={settled ? p : { ...p, score: before(p) }} from={before(p)} isMe={p.id === me?.id} />)}
        {meOutside && <PlayerRow player={me} from={before(me)} isMe />}
      </ul>
    </div>
  );
}
