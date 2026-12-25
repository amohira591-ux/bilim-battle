import { CategoryManager } from '@/components/dashboard/CategoryManager';
import { guardAdmin } from '@/lib/admin-page';
import { adminCategories } from '@/services/admin';

export const metadata = { title: 'Kategoriyalar' };

export default async function AdminCategoriesPage() {
  await guardAdmin();
  return <CategoryManager categories={await adminCategories()} />;
}
