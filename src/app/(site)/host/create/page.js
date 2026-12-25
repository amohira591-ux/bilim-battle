import { redirect } from 'next/navigation';
import { Container, PageTitle } from '@/components/layout/Section';
import { QuestionStudio } from '@/components/questions/QuestionStudio';
import { getProfile } from '@/lib/auth';
import { listCategories } from '@/services/challenges';

export const metadata = { title: 'Challenge yaratish' };

export default async function CreateChallengePage() {
  if (!(await getProfile())) redirect('/login?next=/host/create');
  return (
    <Container>
      <PageTitle title="O'z challenge'ingni yarat">Mavzuni yoz, AI savollarni tayyorlaydi. Yoki savollarni qo'lda qo'sh.</PageTitle>
      <QuestionStudio categories={await listCategories()} />
    </Container>
  );
}
