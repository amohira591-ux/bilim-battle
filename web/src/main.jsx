import { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Providers } from '@/components/layout/Providers';
import { GameRoom } from '@/components/game/GameRoom';
import { api } from '@/services/http';
import { useHash } from './shim/navigation';
import { Duel, Explore, Home, Host, Play } from './pages';
import { Failed, Shell, Waiting } from './Shell';
import './main.css';

function App() {
  const hash = useHash();
  const [path, query = ''] = hash.split('?');
  const params = new URLSearchParams(query);
  const roomId = path.match(/^\/game\/([^/]+)$/)?.[1];
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const load = useCallback(() => api('/api/data', { method: 'GET' }).then((d) => { setData(d); setError(null); }, setError), []);
  // O'yindan qaytganda ko'rsatkichlar yangilanadi
  useEffect(() => { if (!roomId) load(); }, [roomId, load]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [path]);

  if (roomId) return <GameRoom key={roomId} roomId={roomId} />;
  const needsData = path !== '/play' && path !== '/duel';
  const page = needsData && !data ? (error ? <Failed error={error} retry={load} /> : <Waiting />)
    : path === '/play' ? <Play pin={params.get('pin') ?? ''} />
    : path === '/duel' ? <Duel />
    : path === '/host' ? <Host key={hash} data={data} challenge={params.get('challenge')} mode={params.get('mode')} />
    : path === '/explore' ? <Explore data={data} /> : <Home data={data} />;
  return <Shell path={path}>{page}</Shell>;
}
createRoot(document.getElementById('root')).render(<Providers><App /></Providers>);
