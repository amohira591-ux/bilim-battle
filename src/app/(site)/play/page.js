import { JoinForm } from '@/components/game/JoinForm';
import { PublicRooms } from '@/components/game/PublicRooms';
import { ResumeBanner } from '@/components/game/ResumeBanner';
import { Container, PageTitle } from '@/components/layout/Section';
import { listPublicRooms } from '@/services/challenges';

export const metadata = { title: "O'yinga qo'shilish" };

export default async function PlayPage({ searchParams }) {
  const [{ pin }, rooms] = await Promise.all([searchParams, listPublicRooms()]);
  return (
    <Container>
      <PageTitle title="Jangga tayyormisan?">Boshlovchi bergan PIN'ni kirit yoki ochiq xonalardan birini tanla.</PageTitle>
      <ResumeBanner />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
        <JoinForm key={String(pin ?? '')} initialPin={typeof pin === 'string' ? pin.replace(/\D/g, '').slice(0, 6) : ''} />
        <PublicRooms initial={rooms} />
      </div>
    </Container>
  );
}
