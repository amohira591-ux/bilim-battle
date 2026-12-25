import { getProfile } from '@/lib/auth';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }) {
  return (<><SiteHeader profile={await getProfile()} /><main>{children}</main><SiteFooter /></>);
}
