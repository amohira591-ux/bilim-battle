import { ChevronDown } from 'lucide-react';
import { AdminTitle } from '@/components/dashboard/AdminShell';
import { Pagination } from '@/components/dashboard/Pagination';
import { When } from '@/components/dashboard/When';
import { Avatar } from '@/components/game/Avatar';
import { Badge, Card, EmptyState } from '@/components/ui/Surface';
import { guardAdmin } from '@/lib/admin-page';
import { MODES } from '@/lib/constants';
import { adminSessions, pageOf } from '@/services/admin';

export const metadata = { title: "O'yin sessiyalari" };

const statusOf = (s) => (s.finished_at ? ['good', 'Yakunlangan'] : s.room.status === 'active' ? ['sun', "O'yin ketmoqda"] : ['neutral', 'Uzilgan']);

export default async function AdminSessionsPage({ searchParams }) {
  await guardAdmin();
  const page = pageOf((await searchParams).page);
  const { rows, count } = await adminSessions({ page });
  return (
    <>
      <AdminTitle title="O'yin sessiyalari" />
      {rows.length === 0 && <EmptyState title="Hali o'yin o'ynalmagan">Birinchi jang boshlangach, natijalar shu yerda chiqadi.</EmptyState>}
      <div className="space-y-3">
        {rows.map((s) => {
          const [tone, label] = statusOf(s);
          return (
            <Card as="details" key={s.id} className="group">
              <summary className="flex list-none flex-wrap items-center gap-x-4 gap-y-2 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
                <div className="min-w-0 flex-1 basis-52"><p className="truncate font-bold">{s.challenge_title}</p><p className="text-sm text-muted">{MODES[s.mode].name}, {s.player_count} o'yinchi, PIN {s.room.pin}</p></div>
                <Badge tone={tone}>{label}</Badge><span className="text-sm text-muted"><When at={s.started_at} /></span><ChevronDown className="size-5 text-muted transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <ol className="space-y-1 border-t border-line p-4 sm:px-5">
                {(s.results ?? []).map((p) => <li key={p.id} className="flex items-center gap-3 py-1"><span className="w-6 text-center font-bold tabular-nums">{p.rank}</span><Avatar name={p.avatar} className="size-8" /><span className="min-w-0 flex-1 truncate font-medium">{p.nickname}</span><span className="text-sm text-muted">{p.correctCount} to'g'ri</span><span className="font-bold tabular-nums">{p.score.toLocaleString('ru-RU')}</span></li>)}
                {!s.results && <li className="text-muted">Natijalar o'yin yakunlangach saqlanadi.</li>}
              </ol>
            </Card>
          );
        })}
      </div>
      <Pagination page={page} count={count} />
    </>
  );
}
