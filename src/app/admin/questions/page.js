import { QuestionBank } from '@/components/dashboard/QuestionBank';
import { guardAdmin } from '@/lib/admin-page';
import { challengeOptions, pageOf, questionBank } from '@/services/admin';
import { listCategories } from '@/services/challenges';

export const metadata = { title: 'Savollar banki' };
const text = (v) => (typeof v === 'string' ? v.slice(0, 200) : '');
const id = (v) => (/^[0-9a-f-]{36}$/i.test(v ?? '') ? v : '');

export default async function AdminQuestionsPage({ searchParams }) {
  await guardAdmin();
  const p = await searchParams;
  const filters = {
    q: text(p.q), category: id(p.category), challenge: p.challenge === 'none' ? 'none' : id(p.challenge),
    difficulty: ['easy', 'medium', 'hard'].includes(p.difficulty) ? p.difficulty : '', status: ['draft', 'approved'].includes(p.status) ? p.status : '',
  };
  const page = pageOf(p.page);
  const [result, challenges, categories] = await Promise.all([questionBank({ ...filters, page }), challengeOptions(), listCategories()]);
  return <QuestionBank {...result} page={page} filters={filters} challenges={challenges} categories={categories} />;
}
