import { Sparkles } from 'lucide-react';
import { HostSetup } from '@/components/game/HostSetup';
import { ResumeBanner } from '@/components/game/ResumeBanner';
import { Container, PageTitle } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { getProfile } from '@/lib/auth';
import { gameDefaults, listChallenges } from '@/services/challenges';

export const metadata = { title: "O'yin ochish" };

export default async function HostPage({ searchParams }) {
  const [{ challenge }, profile] = await Promise.all([searchParams, getProfile()]);
  const [challenges, defaults] = await Promise.all([listChallenges({ userId: profile?.id }), gameDefaults()]);
  return (
    <Container>
      <PageTitle title="Jang maydonini och" action={<Button href="/host/create" variant="secondary" icon={Sparkles}>AI bilan savol yaratish</Button>}>Challenge va rejimni tanla, PIN'ni do'stlaringga yubor.</PageTitle>
      <ResumeBanner />
      <HostSetup key={challenge} challenges={challenges} defaults={defaults} profile={profile} initialId={challenge} />
    </Container>
  );
}
