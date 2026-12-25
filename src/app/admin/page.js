import Link from 'next/link';
import { Database, Layers, Sparkles, Swords } from 'lucide-react';
import { AdminTitle } from '@/components/dashboard/AdminShell';
import { When } from '@/components/dashboard/When';
import { ChallengeArt } from '@/components/challenge/ChallengeArt';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Surface';
import { guardAdmin } from '@/lib/admin-page';
import { adminOverview } from '@/services/admin';

const KIND = { game: Swords, question: Database, challenge: Layers };

export default async function AdminHome() {
  await guardAdmin();
  const { totals, activity, popular } = await adminOverview();
  const stats = [
    ['Challenge\'lar', totals.challenges, '/admin/challenges'], ['Savollar', totals.questions, '/admin/questions', totals.drafts > 0 && `${totals.drafts} ta qoralama`],
    ["O'yinchilar", totals.players, '/admin/players'], ["Yakunlangan o'yinlar", totals.games, '/admin/sessions', totals.live > 0 && `${totals.live} ta xona ochiq`],
  ];
  const top = Math.max(1, ...popular.map((c) => c.play_count));
  return (
    <>
      <AdminTitle title="Umumiy ko'rinish"><Button href="/admin/ai" icon={Sparkles}>AI savol yaratish</Button></AdminTitle>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([label, value, href, note]) => (
          <Card key={label} className="relative flex flex-col-reverse justify-end p-5 transition-shadow hover:shadow-lift sm:p-6">
            <dt className="mt-1 font-medium text-muted"><Link href={href} className="after:absolute after:inset-0">{label}</Link>{note && <span className="block text-sm text-brand-text">{note}</span>}</dt>
            <dd className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">{value.toLocaleString('ru-RU')}</dd>
          </Card>
        ))}
      </dl>
      <div className="mt-6 grid items-start gap-6 *:min-w-0 lg:grid-cols-[1.3fr_1fr]">
        <Card className="p-5 sm:p-6"><h2 className="text-xl font-bold">So'nggi faollik</h2>
          <ul className="mt-3 divide-y divide-line">{activity.map((a) => { const Icon = KIND[a.kind]; return <li key={a.kind + a.id} className="flex items-center gap-3 py-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-brand-text"><Icon className="size-5" aria-hidden /></span><div className="min-w-0 flex-1"><p className="truncate font-bold">{a.title}</p><p className="text-sm text-muted">{a.detail}</p></div><span className="text-sm text-muted"><When at={a.at} /></span></li>; })}</ul>
          {activity.length === 0 && <p className="py-8 text-center text-muted">Hozircha faollik yo'q.</p>}
        </Card>
        <Card className="p-5 sm:p-6"><h2 className="text-xl font-bold">Mashhur challenge'lar</h2>
          <ol className="mt-4 space-y-4">{popular.map((c) => <li key={c.id} className="flex items-center gap-3"><ChallengeArt art={c.art} className="h-11 w-16 shrink-0 rounded-xl" /><div className="min-w-0 flex-1"><p className="flex justify-between gap-3"><span className="truncate font-bold">{c.title}</span><span className="shrink-0 text-muted tabular-nums">{c.play_count} marta</span></p><div className="mt-1.5 h-1.5 rounded-full bg-surface-2"><div className="h-full rounded-full bg-brand" style={{ width: `${(c.play_count / top) * 100}%` }} /></div></div></li>)}</ol>
        </Card>
      </div>
    </>
  );
}
