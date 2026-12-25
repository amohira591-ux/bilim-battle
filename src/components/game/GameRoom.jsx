'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { DoorOpen, LogOut, SkipForward, Square, Volume2, VolumeX, WifiOff } from 'lucide-react';
import { useGameRoom } from '@/hooks/useGameRoom';
import { useSound } from '@/hooks/useSound';
import { useStored } from '@/hooks/useStored';
import { Button } from '@/components/ui/Button';
import { Confirm } from '@/components/ui/Modal';
import { LogoMark } from '@/components/ui/Logo';
import { useToast } from '@/components/ui/Toast';
import { Avatar } from './Avatar';
import { CountdownView } from './CountdownView';
import { FinalView } from './FinalView';
import { LeaderboardView } from './LeaderboardView';
import { LobbyView } from './LobbyView';
import { QuestionView } from './QuestionView';

const VIEWS = { lobby: LobbyView, countdown: CountdownView, question: QuestionView, reveal: QuestionView, leaderboard: LeaderboardView, finished: FinalView };

export function GameRoom({ roomId }) {
  const game = useGameRoom(roomId);
  const { state, me, isHost, error } = game;
  const sound = useSound();
  const toast = useToast();
  const router = useRouter();
  const [, setLastRoom] = useStored('bb-last-room');
  const [asking, setAsking] = useState(null); // 'leave' | 'end'

  const finished = state?.phase === 'finished';
  const { pin } = state ?? {};
  const title = state?.challenge.title;
  useEffect(() => {
    if (error) setLastRoom(null);
    else if (title) setLastRoom(finished ? null : JSON.stringify({ roomId, pin, title }));
  }, [error, finished, pin, title, roomId, setLastRoom]);

  const act = async (action, body) => {
    try { await game.send(action, body); } catch (e) { toast.error(e.message); game.refresh(); }
  };
  const leave = async () => {
    if (me && !finished) await game.send('leave').catch(() => {});
    setLastRoom(null);
    router.push('/play');
  };

  if (error) {
    return (
      <Arena><div className="m-auto max-w-md px-5 text-center"><Avatar name="fazogir" className="mx-auto size-24" /><h1 className="mt-6 font-display text-2xl font-extrabold">Xonaga kirib bo'lmadi</h1><p className="mt-3 text-lg text-white/80">{error.message}</p><Button href="/play" variant="accent" className="mt-7" icon={DoorOpen}>PIN bilan kirish</Button></div></Arena>
    );
  }
  if (!state) return <Arena><div role="status" className="m-auto text-center"><motion.div animate={{ y: [0, -14, 0] }} transition={{ repeat: Infinity, duration: 1 }}><LogoMark className="mx-auto size-20" /></motion.div><p className="mt-4 text-lg font-bold">Jang maydoni ochilmoqda…</p></div></Arena>;

  const player = me && state.players.find((p) => p.id === me.id);
  const View = VIEWS[state.phase];
  // Savol va natija bitta ekran: kartalar joyida qolib, faqat rangi o'zgaradi
  const viewKey = ['question', 'reveal'].includes(state.phase) ? `q-${state.questionIndex}` : state.phase;
  const active = state.status === 'active';

  return (
    <Arena>
      <header className="flex items-center gap-2 px-4 pt-3 sm:px-6 sm:pt-4">
        <LogoMark className="size-9" />
        <p className="mr-auto min-w-0 truncate pl-1 font-bold">{state.challenge.title}</p>
        {isHost && active && state.phase !== 'countdown' && <Button variant="glass" size="sm" icon={SkipForward} aria-label="Keyingi bosqich" onClick={() => act('next', { version: state.version })}><span className="hidden sm:inline">{state.phase === 'question' ? 'Savolni yakunlash' : 'Keyingi'}</span></Button>}
        <Button variant="glass" size="icon" onClick={sound.toggle} aria-pressed={sound.muted} aria-label={sound.muted ? 'Ovozni yoqish' : "Ovozni o'chirish"}>{sound.muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}</Button>
        {isHost && active
          ? <Button variant="glass" size="icon" aria-label="O'yinni yakunlash" onClick={() => setAsking('end')}><Square className="size-5" /></Button>
          : <Button variant="glass" size="icon" aria-label="Xonadan chiqish" onClick={() => (finished || !player ? leave() : setAsking('leave'))}><LogOut className="size-5" /></Button>}
      </header>
      <AnimatePresence>
        {!game.connected && !finished && (
          <motion.p role="status" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ delay: 1.5 }} className="mx-4 mt-2 flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-sun px-3 py-1.5 text-sm font-bold text-[#2A1E00]"><WifiOff className="size-4" aria-hidden />Jonli aloqa tiklanmoqda, o'yin davom etadi</motion.p>
        )}
      </AnimatePresence>
      <AnimatePresence mode="wait" initial={false}>
        <motion.main key={viewKey} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }} className="flex flex-1 flex-col">
          <View game={game} state={state} me={player} isHost={isHost} act={act} play={sound.play} />
        </motion.main>
      </AnimatePresence>
      <Confirm open={asking === 'leave'} onClose={() => setAsking(null)} onConfirm={leave} title="Xonadan chiqasanmi?" confirmLabel="Chiqish">O'yin boshlangan bo'lsa, qayta qo'shila olmaysan.</Confirm>
      <Confirm open={asking === 'end'} onClose={() => setAsking(null)} onConfirm={() => act('end')} title="O'yin yakunlansinmi?" confirmLabel="Yakunlash">Hamma o'yinchilar hozirgi ballari bilan yakuniy natijani ko'radi.</Confirm>
    </Arena>
  );
}

const Arena = ({ children }) => <div className="bg-arena flex min-h-dvh flex-col text-white">{children}</div>;
