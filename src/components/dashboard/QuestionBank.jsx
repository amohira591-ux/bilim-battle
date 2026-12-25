'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CircleCheck, Download, FileClock, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ANSWER_STYLES, DIFFICULTIES, QUESTION_DIFFICULTIES } from '@/lib/constants';
import { api } from '@/services/http';
import { QuestionForm } from '@/components/questions/QuestionForm';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Confirm, Modal } from '@/components/ui/Modal';
import { Badge, Card, DIFFICULTY_TONE, EmptyState } from '@/components/ui/Surface';
import { useToast } from '@/components/ui/Toast';
import { AdminTitle } from './AdminShell';
import { Pagination } from './Pagination';
import { useAdminAction } from './useAdminAction';

const SOURCES = { seed: "Boshlang'ich", ai: 'AI', manual: "Qo'lda" };

export function QuestionBank({ rows, count, page, filters, challenges, categories }) {
  const router = useRouter();
  const path = usePathname();
  const act = useAdminAction();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(filters.q);
  const [picked, setPicked] = useState([]);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null); // savol id'lari
  const selected = picked.filter((id) => rows.some((r) => r.id === id));

  const setFilter = (patch) => {
    const next = Object.fromEntries(Object.entries({ ...filters, q: query, ...patch }).filter(([, v]) => v));
    startTransition(() => router.replace(`${path}?${new URLSearchParams(next)}`));
  };
  // Yozib bo'lingach qidirish
  const apply = useRef(setFilter);
  useEffect(() => { apply.current = setFilter; });
  useEffect(() => {
    if (query === filters.q) return;
    const id = setTimeout(() => apply.current({ q: query }), 350);
    return () => clearTimeout(id);
  }, [query, filters.q]);

  const bulk = async (ids, action, message) => {
    await act('/api/admin/questions', { method: 'PATCH', body: { ids, action } }, message).catch(() => {});
    setPicked([]);
  };
  const save = async (v) => {
    if (editing === 'new') {
      const { challengeId, categoryId, status, ...question } = v;
      const { saved } = await api('/api/admin/questions', { body: { challengeId, categoryId, status, source: 'manual', questions: [question] } });
      if (!saved) throw new Error("Bunday savol shu challenge'da allaqachon bor.");
    } else await api(`/api/admin/questions/${editing.id}`, { method: 'PATCH', body: v });
    toast.success('Savol saqlandi');
    setEditing(null);
    router.refresh();
  };
  const exportUrl = `/api/admin/questions/export?${new URLSearchParams(Object.entries(filters).filter(([, v]) => v))}`;
  const filtered = Object.values(filters).some(Boolean);

  return (
    <>
      <AdminTitle title="Savollar banki">
        <a href={exportUrl} download className="press inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-line bg-surface px-5 text-[15px] font-bold [--edge:var(--line)]"><Download className="size-5" aria-hidden />JSON</a>
        <Button href="/admin/ai" variant="secondary" icon={Sparkles}>AI bilan</Button>
        <Button icon={Plus} onClick={() => setEditing('new')}>Yangi savol</Button>
      </AdminTitle>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
        <Input type="search" aria-label="Savol matni bo'yicha qidirish" placeholder="Savol matni" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Select aria-label="Challenge" value={filters.challenge} onChange={(e) => setFilter({ challenge: e.target.value })}><option value="">Barcha challenge'lar</option><option value="none">Biriktirilmagan</option>{challenges.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</Select>
        <Select aria-label="Kategoriya" value={filters.category} onChange={(e) => setFilter({ category: e.target.value })}><option value="">Barcha kategoriyalar</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        <Select aria-label="Qiyinlik" value={filters.difficulty} onChange={(e) => setFilter({ difficulty: e.target.value })}><option value="">Har qanday qiyinlik</option>{QUESTION_DIFFICULTIES.map((d) => <option key={d} value={d}>{DIFFICULTIES[d]}</option>)}</Select>
        <Select aria-label="Holat" value={filters.status} onChange={(e) => setFilter({ status: e.target.value })}><option value="">Har qanday holat</option><option value="approved">Tasdiqlangan</option><option value="draft">Qoralama</option></Select>
      </div>
      <div className="mt-5 mb-3 flex min-h-11 flex-wrap items-center gap-2.5">
        <label className="mr-auto flex cursor-pointer items-center gap-3 font-medium"><input type="checkbox" className="size-5 accent-[#6c4aff]" checked={rows.length > 0 && selected.length === rows.length} onChange={(e) => setPicked(e.target.checked ? rows.map((r) => r.id) : [])} />{selected.length > 0 ? `${selected.length} ta tanlandi` : `${count} ta savol`}</label>
        {selected.length > 0 && <>
          <Button size="sm" icon={CircleCheck} onClick={() => bulk(selected, 'approve', 'Savollar tasdiqlandi')}>Tasdiqlash</Button>
          <Button size="sm" variant="secondary" icon={FileClock} onClick={() => bulk(selected, 'draft', "Qoralamaga o'tkazildi")}>Qoralama</Button>
          <Button size="sm" variant="danger" icon={Trash2} onClick={() => setDeleting(selected)}>O'chirish</Button>
        </>}
      </div>
      {rows.length === 0
        ? <EmptyState title="Savol topilmadi" action={filtered && <Button variant="secondary" onClick={() => { setQuery(''); startTransition(() => router.replace(path)); }}>Filtrlarni tozalash</Button>}>Boshqa filtr tanlang yoki yangi savol qo'shing.</EmptyState>
        : <ul className={cn('space-y-3 transition-opacity', pending && 'opacity-50')}>
            {rows.map((q) => (
              <Card as="li" key={q.id} className="flex items-start gap-3 p-4">
                <input type="checkbox" aria-label="Tanlash" className="mt-1.5 size-5 shrink-0 accent-[#6c4aff]" checked={picked.includes(q.id)} onChange={(e) => setPicked((l) => (e.target.checked ? [...l, q.id] : l.filter((id) => id !== q.id)))} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold break-words">{q.question}</p>
                  <p className="mt-1 text-[15px] break-words text-good">{ANSWER_STYLES[q.correctAnswer].letter}. {q.options[q.correctAnswer]}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5"><Badge tone={DIFFICULTY_TONE[q.difficulty]}>{DIFFICULTIES[q.difficulty]}</Badge>{q.status === 'draft' && <Badge tone="brand">Qoralama</Badge>}<Badge>{q.challenge ?? 'Biriktirilmagan'}</Badge><Badge>{SOURCES[q.source]}</Badge></div>
                </div>
                <div className="flex flex-col sm:flex-row"><Button variant="ghost" size="icon" aria-label="Tahrirlash" onClick={() => setEditing(q)}><Pencil className="size-5" /></Button><Button variant="ghost" size="icon" aria-label="O'chirish" onClick={() => setDeleting([q.id])}><Trash2 className="size-5" /></Button></div>
              </Card>
            ))}
          </ul>}
      <Pagination page={page} count={count} />
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === 'new' ? 'Yangi savol' : 'Savolni tahrirlash'} wide><QuestionForm bank={{ challenges, categories }} question={editing === 'new' ? { challengeId: filters.challenge === 'none' ? '' : filters.challenge, categoryId: filters.category } : editing} onSubmit={save} /></Modal>
      <Confirm open={Boolean(deleting)} onClose={() => setDeleting(null)} title={`${deleting?.length} ta savol o'chirilsinmi?`} onConfirm={() => bulk(deleting, 'delete', "O'chirildi")}>Bu amalni ortga qaytarib bo'lmaydi.</Confirm>
    </>
  );
}
