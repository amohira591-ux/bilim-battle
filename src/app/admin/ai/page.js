import { AdminTitle } from '@/components/dashboard/AdminShell';
import { QuestionStudio } from '@/components/questions/QuestionStudio';
import { guardAdmin } from '@/lib/admin-page';
import { adminChallenges } from '@/services/admin';
import { listCategories } from '@/services/challenges';

export const metadata = { title: 'AI generator' };

export default async function AdminAiPage() {
  await guardAdmin();
  const [challenges, categories] = await Promise.all([adminChallenges(), listCategories()]);
  return <><AdminTitle title="AI savol generatori" /><QuestionStudio categories={categories} adminChallenges={challenges.map(({ id, title, categoryId }) => ({ id, title, categoryId }))} /></>;
}
