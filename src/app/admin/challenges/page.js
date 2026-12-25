import { ChallengeManager } from '@/components/dashboard/ChallengeManager';
import { guardAdmin } from '@/lib/admin-page';
import { adminChallenges } from '@/services/admin';
import { listCategories } from '@/services/challenges';

export const metadata = { title: "Challenge'lar" };

export default async function AdminChallengesPage() {
  await guardAdmin();
  const [challenges, categories] = await Promise.all([adminChallenges(), listCategories()]);
  return <ChallengeManager challenges={challenges} categories={categories} />;
}
