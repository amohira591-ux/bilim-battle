'use client';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Surface';

export default function SiteError({ reset }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20">
      <EmptyState avatar="robot" title="Sahifani yuklab bo'lmadi" action={<Button icon={RotateCcw} onClick={reset}>Qayta urinish</Button>}>
        Ma'lumotlar bazasiga ulanishda xatolik yuz berdi. Loyihani endi sozlayotgan bo'lsangiz, Supabase o'zgaruvchilari va migratsiyalarni tekshiring.
      </EmptyState>
    </div>
  );
}
