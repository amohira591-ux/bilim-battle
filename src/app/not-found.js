import { Compass } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Surface';

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-2xl content-center px-4">
      <EmptyState avatar="fazogir" title="Bu sahifa koinotda adashib qoldi" action={<Button href="/explore" icon={Compass}>Challenge'larni ko'rish</Button>}>Havola eskirgan yoki noto'g'ri yozilgan.</EmptyState>
    </main>
  );
}
