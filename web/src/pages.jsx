import { useState } from 'react';
import { ArrowRight, Copy, Crown, Gamepad2, Radio, Swords, Users } from 'lucide-react';
import { AVATARS } from '@/lib/constants';
import { useStored } from '@/hooks/useStored';
import { api } from '@/services/http';
import { Avatar } from '@/components/game/Avatar';
import { AvatarPicker } from '@/components/game/AvatarPicker';
import { HostSetup } from '@/components/game/HostSetup';
import { JoinForm } from '@/components/game/JoinForm';
import { PublicRooms } from '@/components/game/PublicRooms';
import { ResumeBanner } from '@/components/game/ResumeBanner';
import { ChallengeCard } from '@/components/challenge/ChallengeCard';
import { Explorer } from '@/components/challenge/Explorer';
import { HeroDuel } from '@/components/layout/HeroDuel';
import { Container, PageTitle } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Card, Notice } from '@/components/ui/Surface';

const WAYS = [
  { href: '/duel', icon: Swords, title: '1 ga 1', text: "Saytdagi boshqa odam bilan duel. Raqib topilishi bilan o'yin o'zi boshlanadi.", action: 'Raqib topish' },
  { href: '/host?mode=team', icon: Users, title: 'Jamoaviy jang', text: "2, 3 yoki 4 jamoa. Har kim telefonidan kiradi va jamoasini tanlaydi.", action: 'Jamoa xonasini ochish' },
  { href: '/host', icon: Crown, title: 'Hamma hammaga qarshi', text: "Sinf yoki davra uchun: 100 kishigacha bitta xonada.", action: 'Xona ochish' },
];
const STEPS = [['Xona och', "Mavzu va rejimni tanla. Ro'yxatdan o'tish shart emas."], ["PIN'ni yubor", "Do'stlaring PIN yoki havola orqali telefonidan qo'shiladi."], ['Birga o\'yna', "Savol hammada bir vaqtda ochiladi, tezroq topgan ko'proq ball oladi."]];

export function Home({ data }) {
  const { challenges, stats } = data;
  const numbers = [
    [challenges.length, 'tayyor challenge'], [challenges.reduce((n, c) => n + c.questionCount, 0), 'izohli savol'],
    stats.players > 0 ? [stats.players, "o'yinchi qatnashgan"] : [4, "o'yin rejimi"],
    stats.games > 0 ? [stats.games, 'jang yakunlangan'] : [100, "o'yinchigacha bitta xonada"],
  ];
  return (
    <>
      <section className="bg-arena overflow-hidden text-white">
        <Container className="grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:py-20">
          <div>
            <h1 className="font-display text-[2rem] leading-[1.12] font-black tracking-tight sm:text-5xl xl:text-[3.5rem]">Bilimingni <span className="text-sun">jang maydoniga</span> olib chiq!</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl">Haqiqiy odamlar bilan jonli viktorina: 1 ga 1 duel yoki jamoa bo'lib. Telefon va PIN yetarli.</p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Button href="/duel" variant="accent" size="lg" icon={Swords}>Raqib topish</Button>
              <Button href="/play" variant="glass" size="lg" icon={Gamepad2}>PIN bilan kirish</Button>
            </div>
          </div>
          <HeroDuel />
        </Container>
      </section>
      <Container>
        <dl className="relative -mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line shadow-soft lg:grid-cols-4">
          {numbers.map(([value, label]) => <div key={label} className="flex flex-col-reverse bg-surface px-5 py-5 sm:px-7"><dt className="text-[15px] text-muted">{label}</dt><dd className="font-display text-3xl font-extrabold text-brand-text tabular-nums">{value.toLocaleString('ru-RU')}</dd></div>)}
        </dl>
        <div className="pt-10"><ResumeBanner /></div>
        <section className="pt-6">
          <h2 className="mb-7 font-display text-2xl font-extrabold sm:text-3xl">Kim bilan o'ynaysan?</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {WAYS.map(({ href, icon: Icon, title, text, action }) => (
              <Card key={title} className="flex flex-col items-start p-6">
                <span className="grid size-14 place-items-center rounded-2xl bg-brand text-white shadow-[0_5px_0_#4c2fd0]"><Icon className="size-6" aria-hidden /></span>
                <h3 className="mt-5 text-xl font-bold">{title}</h3><p className="mt-1.5 mb-6 text-muted">{text}</p>
                <Button href={href} variant="secondary" className="mt-auto">{action}</Button>
              </Card>
            ))}
          </div>
        </section>
        <section className="pt-20">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Mashhur challenge'lar</h2>
            <Button href="/explore" variant="ghost">Hammasini ko'rish<ArrowRight className="size-5" aria-hidden /></Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{challenges.slice(0, 6).map((c) => <ChallengeCard key={c.id} challenge={c} />)}</div>
        </section>
        <section className="grid gap-5 pt-20 lg:grid-cols-5">
          <ol className="bg-arena space-y-6 rounded-[2rem] p-7 text-white sm:p-10 lg:col-span-3">
            {STEPS.map(([title, text], i) => <li key={title} className="flex gap-4"><span className="font-display text-3xl font-black text-sun">{i + 1}</span><div><h3 className="text-xl font-bold">{title}</h3><p className="mt-1 text-white/85">{text}</p></div></li>)}
          </ol>
          <div className="flex flex-col justify-between gap-6 rounded-[2rem] bg-sun p-7 text-[#2A1E00] sm:p-10 lg:col-span-2">
            <h2 className="font-display text-2xl leading-tight font-extrabold">O'z qahramoningni tanla</h2>
            <div className="grid grid-cols-6 gap-2">{AVATARS.map((a) => <Avatar key={a} name={a} className="aspect-square size-auto w-full" />)}</div>
          </div>
        </section>
      </Container>
    </>
  );
}

export const Explore = ({ data }) => <Container><PageTitle title="Challenge'lar">Mavzuni tanla, keyin rejimni belgilab xona och.</PageTitle><Explorer challenges={data.challenges} categories={data.categories} /></Container>;

export const Play = ({ pin }) => (
  <Container>
    <PageTitle title="Jangga tayyormisan?">Boshlovchi bergan PIN'ni kirit yoki ochiq xonalardan birini tanla.</PageTitle>
    <ResumeBanner />
    <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12"><JoinForm key={pin} initialPin={pin.replace(/\D/g, '').slice(0, 6)} /><PublicRooms initial={[]} /></div>
  </Container>
);

export const Host = ({ data, challenge, mode }) => (
  <Container>
    <PageTitle title="Jang maydonini och">Challenge va rejimni tanla, PIN'ni do'stlaringga yubor.</PageTitle>
    <ResumeBanner />
    <HostSetup challenges={data.challenges} defaults={data.defaults} profile={null} initialId={challenge} initialMode={['team', 'speed', 'solo'].includes(mode) ? mode : 'classic'} />
  </Container>
);

/** 1 ga 1: tasodifiy odam bilan yoki do'stni havola orqali chaqirib */
export function Duel() {
  const [name, setName] = useStored('bb-nickname');
  const [saved, setAvatar] = useStored('bb-avatar');
  const avatar = AVATARS.includes(saved) ? saved : 'bars';
  const [draft, setDraft] = useState(name ?? '');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const go = async (kind) => {
    const nickname = draft.trim();
    if (nickname.length < 2) return setError('Taxallus kamida 2 ta belgidan iborat bo\'lsin');
    setBusy(kind);
    setError('');
    try {
      const player = { nickname, avatar };
      let room;
      if (kind === 'match') {
        // Oldingi kutish xonasi ochiq qolgan bo'lsa yopamiz, aks holda odam o'ziga raqib bo'lib qoladi
        const old = sessionStorage.getItem('bb-duel');
        if (old) await api(`/api/games/${old}/leave`).catch(() => {});
        room = await api('/api/match', { body: player });
        sessionStorage.setItem('bb-duel', room.roomId);
      }
      else {
        const { challenges } = await api('/api/data', { method: 'GET' });
        room = await api('/api/rooms', { body: { challengeId: challenges[Math.floor(Math.random() * challenges.length)].id, mode: 'classic', maxPlayers: 2, questionTime: 15, questionCount: 7, player } });
      }
      setName(nickname);
      location.hash = `/game/${room.roomId}`;
    } catch (e) { setError(e.message); setBusy(''); }
  };
  return (
    <Container className="max-w-3xl">
      <PageTitle title="1 ga 1 duel">7 savol, har biriga 15 soniya, tasodifiy mavzu. Raqibing doim haqiqiy odam.</PageTitle>
      <Card as="form" onSubmit={(e) => { e.preventDefault(); go('match'); }} className="space-y-6 p-5 sm:p-8">
        <Input label="Taxallus" placeholder="Masalan: Temur" maxLength={16} autoComplete="nickname" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <AvatarPicker value={avatar} onChange={setAvatar} />
        <Notice>{error}</Notice>
        <div className="grid gap-4 sm:grid-cols-2">
          <Button type="submit" variant="accent" size="lg" icon={Radio} loading={busy === 'match'} disabled={Boolean(busy)}>Raqib topish</Button>
          <Button variant="secondary" size="lg" icon={Copy} loading={busy === 'friend'} disabled={Boolean(busy)} onClick={() => go('friend')}>Do'stimni chaqirish</Button>
        </div>
        <p className="text-muted">Hozir hech kim kutmayotgan bo'lsa, xonada kutib turasan: keyingi kirgan odam bilan o'yin o'zi boshlanadi. Do'sting bilan o'ynash uchun ikkinchi tugmani bos va PIN yoki havolani yubor.</p>
      </Card>
    </Container>
  );
}
