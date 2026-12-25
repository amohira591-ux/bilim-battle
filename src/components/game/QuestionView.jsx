'use client';
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Check, Lightbulb, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ANSWER_STYLES, DIFFICULTIES } from '@/lib/constants';
import { useRemaining } from '@/hooks/useRemaining';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { Avatar } from './Avatar';
import { Score } from './PlayerRow';

export function QuestionView({ game, state, me, isHost, act, play }) {
  const toast = useToast();
  const { question, reveal, questionIndex } = state;
  const isReveal = state.phase === 'reveal';
  const result = me?.result;
  const selected = result?.selected ?? game.selected;
  const answered = selected !== null && selected !== undefined;
  const playing = state.players.filter((p) => !p.left);
  const answeredCount = playing.filter((p) => p.answered).length;

  useEffect(() => {
    if (!isReveal || !me) return;
    if (!result?.isCorrect) return play('wrong');
    play('correct');
    confetti({ particleCount: 90, spread: 75, origin: { y: 0.65 }, disableForReducedMotion: true, colors: ['#6C4AFF', '#38BDF8', '#FFD43B', '#4ADE80'] });
    // Natija faqat bosqich almashganda bir marta nishonlanadi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReveal, questionIndex]);

  const choose = async (i) => {
    if (!me || answered || isReveal) return;
    play('tap');
    try { await game.answer(questionIndex, i); } catch (e) { toast.error(e.message); }
  };

  // Klaviatura: 1-4 tugmalari
  const chooseRef = useRef(choose);
  useEffect(() => { chooseRef.current = choose; });
  useEffect(() => {
    const onKey = (e) => { if (/^[1-4]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) chooseRef.current(Number(e.key) - 1); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!question) return null;
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pt-4 pb-4 sm:px-6 sm:pb-6">
      <div className="flex items-center gap-4">
        <p className="shrink-0 font-bold tabular-nums"><span className="sr-only">Savol </span>{questionIndex + 1} / {state.totalQuestions}</p>
        <div className="flex h-2.5 flex-1 gap-1" aria-hidden>{Array.from({ length: state.totalQuestions }, (_, i) => <span key={i} className={cn('flex-1 rounded-full transition-colors', i < questionIndex ? 'bg-sky' : i === questionIndex ? 'bg-sun' : 'bg-white/18')} />)}</div>
        <p className="shrink-0 text-sm font-bold text-white/85">{DIFFICULTIES[question.difficulty]}</p>
      </div>

      <div className="relative mt-4 flex flex-1 flex-col items-center justify-center rounded-[2rem] bg-white px-5 pt-14 pb-6 text-center text-[#16103A] sm:px-10 sm:pt-16">
        <div className="absolute top-3 right-4 left-4 flex items-start justify-between">
          {isReveal ? <span /> : <span className="rounded-full bg-[#EEF0FF] px-3.5 py-1.5 text-sm font-bold text-[#5C5680] tabular-nums" aria-live="off">{answeredCount} / {playing.length} javob</span>}
          {!isReveal && <Timer endsAt={state.phaseEndsAt} total={state.questionTime} offset={game.clockOffset} play={play} />}
        </div>
        <h1 className={cn('max-w-4xl leading-snug font-extrabold break-words', question.question.length > 120 ? 'text-xl sm:text-3xl' : 'text-2xl sm:text-4xl')}>{question.question}</h1>
        {isReveal && <Feedback me={me} result={result} explanation={reveal?.explanation} />}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4">
        {question.options.map((option, i) => {
          const s = ANSWER_STYLES[i];
          const correct = isReveal && reveal?.correctAnswer === i;
          const picked = selected === i;
          const dim = isReveal ? !correct && !picked : answered && !picked;
          return (
            <motion.button key={i} type="button" onClick={() => choose(i)} disabled={!me || answered || isReveal} aria-pressed={picked}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: dim ? 0.42 : 1, y: 0, scale: correct ? [1, 1.05, 1.02] : 1, x: isReveal && picked && !correct ? [0, -10, 10, -6, 6, 0] : 0 }}
              transition={{ duration: 0.35, delay: isReveal || answered ? 0 : i * 0.06 }}
              className="press flex min-h-16 items-center gap-3 rounded-2xl px-4 py-3 text-left text-lg leading-tight font-bold [--edge-size:6px] sm:min-h-24 sm:text-2xl"
              style={correct ? { background: '#16803c', color: '#fff', '--edge': '#0c5627' } : isReveal && picked ? { background: '#d3224a', color: '#fff', '--edge': '#8e102c' } : { background: s.bg, color: s.ink, '--edge': s.edge }}>
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/25 font-display text-lg font-extrabold">{correct ? <Check className="size-6" aria-label="To'g'ri" /> : isReveal && picked ? <X className="size-6" aria-label="Noto'g'ri" /> : s.letter}</span>
              <span className="min-w-0 flex-1 break-words">{option}</span>
              {picked && !isReveal && <Check className="size-6 shrink-0" aria-label="Tanlandi" />}
              {isReveal && state.mode !== 'solo' && <span className="shrink-0 text-base tabular-nums" aria-label={`${reveal?.counts[i]} kishi tanladi`}>{reveal?.counts[i]}</span>}
            </motion.button>
          );
        })}
      </div>

      <footer className="mt-5 flex min-h-12 items-center gap-3">
        {me ? <>
          <Avatar name={me.avatar} className="size-11" />
          <div className="min-w-0"><p className="truncate font-bold">{me.nickname}</p><p className="text-sm text-white/85" aria-live="polite">{!isReveal && answered ? 'Javob qabul qilindi' : state.mode === 'solo' ? 'Solo mashq' : `${me.rank}-o'rin`}</p></div>
          <Score value={me.score} className="ml-auto font-display text-xl font-extrabold text-sun" />
        </> : <p className="font-medium text-white/85">O'yinchilar telefonidan javob beradi</p>}
        {isHost && state.mode === 'solo' && isReveal && <Button variant="accent" onClick={() => act('next', { version: state.version })}>Keyingi</Button>}
      </footer>
    </div>
  );
}

function Feedback({ me, result, explanation }) {
  const correct = result?.isCorrect;
  return (
    <motion.div role="status" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 360, damping: 22 }} className="mt-5 w-full max-w-2xl">
      {me && <p className={cn('font-display text-2xl font-extrabold sm:text-3xl', correct ? 'text-[#0f7a45]' : 'text-[#c2183f]')}>{correct ? <>To'g'ri! +<Score value={result.points} from={0} /></> : result ? "Noto'g'ri" : 'Vaqt tugadi'}</p>}
      {explanation && <p className="mt-3 flex items-start gap-3 rounded-2xl bg-[#EEF0FF] px-4 py-3 text-left font-medium"><Lightbulb className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />{explanation}</p>}
    </motion.div>
  );
}

const RADIUS = 27;
const LENGTH = 2 * Math.PI * RADIUS;
function Timer({ endsAt, total, offset, play }) {
  const ms = useRemaining(endsAt, offset);
  const seconds = Math.ceil(ms / 1000);
  const urgent = seconds <= 5;
  useEffect(() => { if (urgent && seconds > 0) play('tick'); }, [urgent, seconds, play]);
  return (
    <motion.div role="timer" aria-label={`${seconds} soniya qoldi`} animate={{ scale: urgent && seconds % 2 ? 1.1 : 1 }} className="relative -mt-7 size-20 rounded-full bg-white shadow-lift">
      <svg viewBox="0 0 64 64" className="size-full -rotate-90" aria-hidden><circle cx="32" cy="32" r={RADIUS} fill="none" stroke="#E4E7FA" strokeWidth="7" />
        <circle cx="32" cy="32" r={RADIUS} fill="none" stroke={urgent ? '#d3224a' : '#6C4AFF'} strokeWidth="7" strokeLinecap="round" strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - Math.min(1, ms / (total * 1000)))} style={{ transition: 'stroke-dashoffset 100ms linear' }} /></svg>
      <span className={cn('absolute inset-0 grid place-items-center font-display text-xl font-extrabold tabular-nums', urgent && 'text-[#c2183f]')}>{seconds}</span>
    </motion.div>
  );
}
