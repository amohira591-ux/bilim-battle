import { ArrowRight, Bot, Gamepad2, Gauge, KeyRound, MonitorSmartphone, Sparkles, Swords, Users } from 'lucide-react';
import { MODES } from '@/lib/constants';
import { Avatar } from '@/components/game/Avatar';
import { ChallengeCard } from '@/components/challenge/ChallengeCard';
import { Container } from '@/components/layout/Section';
import { HeroDuel } from '@/components/layout/HeroDuel';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Surface';
import { listChallenges, publicStats } from '@/services/challenges';

const STEPS = [
  { icon: Swords, title: 'Jang maydonini och', text: "Challenge tanla, rejim va vaqtni sozla. Ro'yxatdan o'tish shart emas." },
  { icon: KeyRound, title: "PIN'ni ulash", text: "Do'stlaring 6 xonali PIN va taxallus bilan telefonidan qo'shiladi." },
  { icon: Gamepad2, title: "Tez va to'g'ri javob ber", text: "Savol hammada bir vaqtda ochiladi. Tezroq topgan ko'proq ball oladi." },
];
const MODE_ICONS = { classic: Swords, speed: Gauge, team: Users, solo: Avatar };

export default async function HomePage() {
  const [challenges, stats] = await Promise.all([listChallenges(), publicStats()]);
  const numbers = [
    [stats.challenges, "tayyor challenge"], [stats.questions, 'tasdiqlangan savol'],
    // Yangi platformada nol ko'rsatkichlar o'rniga doimiy imkoniyatlar chiqadi
    stats.players > 0 ? [stats.players, "o'yinchi qatnashgan"] : [4, "o'yin rejimi"],
    stats.games > 0 ? [stats.games, "jang yakunlangan"] : [100, "o'yinchigacha bitta xonada"],
  ];
  return (
    <>
      <section className="bg-arena overflow-hidden text-white">
        <Container className="grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:py-20">
          <div>
            <h1 className="font-display text-[2rem] leading-[1.12] font-black tracking-tight sm:text-5xl xl:text-[3.500rem]">Bilimingni <span className="text-sun">jang maydoniga</span> olib chiq!</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl">Do'stlaring, sinfdoshlaring yoki jamoang bilan bitta savolga bir vaqtda javob beradigan jonli viktorina. Telefon va PIN yetarli.</p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Button href="/play" variant="accent" size="lg" icon={Gamepad2}>O'yinni boshlash</Button>
              <Button href="/host/create" variant="glass" size="lg" icon={Sparkles}>Challenge yaratish</Button>
            </div>
          </div>
          <HeroDuel />
        </Container>
      </section>

      <Container>
        <dl className="relative -mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line shadow-soft lg:grid-cols-4">
          {numbers.map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse bg-surface px-5 py-5 sm:px-7"><dt className="text-[15px] text-muted">{label}</dt><dd className="font-display text-3xl font-extrabold text-brand-text tabular-nums">{value.toLocaleString('ru-RU')}</dd></div>
          ))}
        </dl>

        <section className="pt-20">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Mashhur challenge'lar</h2>
            <Button href="/explore" variant="ghost">Hammasini ko'rish<ArrowRight className="size-5" aria-hidden /></Button>
          </div>
          {challenges.length === 0
            ? <EmptyState title="Hali challenge yo'q">Boshlang'ich savollarni yuklash uchun <code>npm run seed</code> buyrug'ini ishga tushiring.</EmptyState>
            : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{challenges.slice(0, 6).map((c) => <ChallengeCard key={c.id} challenge={c} />)}</div>}
        </section>

        <section className="pt-24">
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Bir daqiqada jang tayyor</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="flex gap-4 md:flex-col">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-[0_5px_0_#4c2fd0]"><Icon className="size-6" aria-hidden /></span>
                <div><h3 className="text-xl font-bold">{i + 1}. {title}</h3><p className="mt-1.5 text-muted">{text}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-5 pt-24 lg:grid-cols-5">
          <div className="bg-arena flex flex-col rounded-[2rem] p-7 text-white sm:p-10 lg:col-span-3">
            <Bot className="size-10 text-sun" aria-hidden />
            <h2 className="mt-5 font-display text-2xl leading-tight font-extrabold sm:text-3xl">Mavzuni yoz, savollarni AI tayyorlaydi</h2>
            <p className="mt-4 max-w-lg text-lg text-white/85">Gemini 4 variantli savol, to'g'ri javob va izoh yozadi. Sen esa tahrirlab, keraksizini o'chirib, darhol o'ynaysan.</p>
            <div className="mt-7 flex flex-wrap gap-2">
              {["O'zbekiston tarixi", 'Fotosintez', 'Ingliz tili fe\'llari', 'Alisher Navoiy'].map((t) => <span key={t} className="rounded-full bg-white/12 px-4 py-2 font-medium">{t}</span>)}
            </div>
            <div className="mt-auto pt-9"><Button href="/host/create" variant="accent" size="lg" icon={Sparkles}>AI bilan yaratish</Button></div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
            <div className="rounded-[2rem] border border-line bg-surface p-7 shadow-soft">
              <MonitorSmartphone className="size-9 text-brand-text" aria-hidden />
              <h3 className="mt-4 text-xl font-bold">Doskada ham, telefonda ham</h3><p className="mt-2 text-muted">Savolni katta ekranga chiqar, o'yinchilar telefondan javob bersin. Aloqa uzilsa, o'yinga o'sha joydan qaytiladi.</p>
            </div>
            <div className="flex items-end justify-between gap-4 rounded-[2rem] bg-sun p-7 text-[#2A1E00]">
              <div><h3 className="text-xl font-bold">O'z qahramoningni tanla</h3><p className="mt-2">Bars, ajdar yoki fazogir — 12 ta personaj.</p></div>
              <div className="flex -space-x-3">{['bars', 'ajdar', 'panda'].map((a) => <Avatar key={a} name={a} className="size-14 border-3 border-sun" />)}</div>
            </div>
          </div>
        </section>

        <section className="pt-24">
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">To'rt xil jang</h2>
          <div className="mt-8 grid gap-x-10 md:grid-cols-2">
            {Object.entries(MODES).map(([key, mode]) => {
              const Icon = MODE_ICONS[key];
              return (
                <div key={key} className="flex items-start gap-4 border-t border-line py-6">
                  {key === 'solo' ? <Avatar name="tulki" className="size-11" /> : <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-brand-text"><Icon className="size-5" aria-hidden /></span>}
                  <div><h3 className="text-lg font-bold">{mode.name}</h3><p className="mt-1 text-muted">{mode.description}</p></div>
                </div>
              );
            })}
          </div>
        </section>
      </Container>
    </>
  );
}
