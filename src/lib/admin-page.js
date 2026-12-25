import 'server-only';
import { redirect } from 'next/navigation';
import { getProfile } from './auth';

/** Layout navigatsiyada qayta ishlamasligi mumkin, shuning uchun har bir admin sahifa ruxsatni o'zi ham tekshiradi */
export async function guardAdmin() {
  const profile = await getProfile();
  if (profile?.role !== 'admin') redirect('/login?next=/admin');
  return profile;
}
