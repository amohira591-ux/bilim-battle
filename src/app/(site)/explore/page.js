import { Sparkles } from 'lucide-react';
import { Explorer } from '@/components/challenge/Explorer';
import { Container, PageTitle } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { listCategories, listChallenges } from '@/services/challenges';

export const metadata = { title: "Challenge'lar" };

export default async function ExplorePage() {
  const [challenges, categories] = await Promise.all([listChallenges(), listCategories()]);
  const used = new Set(challenges.map((c) => c.categoryId));
  return (
    <Container>
      <PageTitle title="Qaysi mavzuda kuchlisan?" action={<Button href="/host/create" icon={Sparkles}>Challenge yaratish</Button>}>Challenge tanla, xona och yoki yolg'iz mashq qil.</PageTitle>
      <Explorer challenges={challenges} categories={categories.filter((c) => used.has(c.id))} />
    </Container>
  );
}
