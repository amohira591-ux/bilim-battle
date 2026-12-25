import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/layout/AuthForm';
import { getProfile } from '@/lib/auth';
import { safeNext } from '@/lib/safe-next';

export const metadata = { title: 'Kirish' };

export default async function LoginPage({ searchParams }) {
  const { next, error } = await searchParams;
  const profile = await getProfile();
  if (profile) redirect(safeNext(next, profile.role === 'admin' ? '/admin' : '/host'));
  return <AuthForm next={next ? safeNext(next) : null} linkError={error === 'link'} />;
}
