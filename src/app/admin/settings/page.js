import { AdminTitle } from '@/components/dashboard/AdminShell';
import { SettingsForm } from '@/components/dashboard/SettingsForm';
import { guardAdmin } from '@/lib/admin-page';
import { adminSettings } from '@/services/admin';

export const metadata = { title: 'Sozlamalar' };

export default async function AdminSettingsPage() {
  await guardAdmin();
  return <><AdminTitle title="Sozlamalar" /><SettingsForm settings={await adminSettings()} hasAi={Boolean(process.env.GEMINI_API_KEY)} /></>;
}
