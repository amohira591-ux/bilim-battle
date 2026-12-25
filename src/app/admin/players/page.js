import { Search } from 'lucide-react';
import { AdminTitle } from '@/components/dashboard/AdminShell';
import { Pagination } from '@/components/dashboard/Pagination';
import { RoleSelect } from '@/components/dashboard/RoleSelect';
import { When } from '@/components/dashboard/When';
import { Avatar } from '@/components/game/Avatar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Card, EmptyState } from '@/components/ui/Surface';
import { guardAdmin } from '@/lib/admin-page';
import { MODES } from '@/lib/constants';
import { adminPlayers, adminUsers, pageOf } from '@/services/admin';

export const metadata = { title: "O'yinchilar" };

export default async function AdminPlayersPage({ searchParams }) {
  const admin = await guardAdmin();
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q.slice(0, 40) : '';
  const page = pageOf(params.page);
  const [players, users] = await Promise.all([adminPlayers({ q, page }), adminUsers()]);
  return (
    <>
      <AdminTitle title="O'yinchilar" />
      <form className="mb-5 flex max-w-md items-start gap-2"><Input className="flex-1" type="search" name="q" defaultValue={q} aria-label="Taxallus bo'yicha qidirish" placeholder="Taxallus" /><Button type="submit" variant="secondary" size="icon" className="!size-12" aria-label="Qidirish"><Search className="size-5" /></Button></form>
      {players.rows.length === 0 ? <EmptyState title="O'yinchi topilmadi">O'yinchilar xonaga qo'shilganda shu yerda ko'rinadi.</EmptyState> : (
        <Card className="divide-y divide-line">
          {players.rows.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-4">
              <Avatar name={p.avatar} className="size-11" />
              <div className="min-w-0 flex-1"><p className="truncate font-bold">{p.nickname}</p><p className="truncate text-sm text-muted">{p.room.challenge?.title ?? "O'chirilgan challenge"}, {MODES[p.room.mode].name}</p></div>
              <div className="text-right"><p className="font-bold tabular-nums">{p.score.toLocaleString('ru-RU')} ball</p><p className="text-sm text-muted"><When at={p.joined_at} /></p></div>
            </div>
          ))}
        </Card>
      )}
      <Pagination page={page} count={players.count} />
      <h2 className="mt-12 mb-4 text-xl font-bold">Ro'yxatdan o'tgan foydalanuvchilar</h2>
      <Card className="divide-y divide-line">
        {users.map((u) => <div key={u.id} className="flex items-center gap-4 p-4"><div className="min-w-0 flex-1"><p className="truncate font-bold">{u.display_name}{u.id === admin.id && ' (siz)'}</p><p className="text-sm text-muted"><When at={u.created_at} /></p></div><RoleSelect id={u.id} name={u.display_name} role={u.role} disabled={u.id === admin.id} /></div>)}
      </Card>
    </>
  );
}
