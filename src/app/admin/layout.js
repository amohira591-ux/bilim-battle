import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth';
import { AdminShell } from '@/components/dashboard/AdminShell';

export const dynamic = 'force-dynamic';
export const metadata = { title: { default: 'Admin', template: '%s — Admin' }, robots: { index: false } };

export default async function AdminLayout({ children }) {
  const profile = await getProfile();
  if (!profile) redirect('/login?next=/admin');
  if (profile.role !== 'admin') redirect('/host');
  return <AdminShell profile={profile}>{children}</AdminShell>;
}
