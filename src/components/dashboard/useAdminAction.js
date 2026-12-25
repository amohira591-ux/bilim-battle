'use client';
import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/services/http';
import { useToast } from '@/components/ui/Toast';

/** So'rov yuboradi, muvaffaqiyatda xabar chiqarib sahifa ma'lumotini yangilaydi */
export function useAdminAction() {
  const router = useRouter();
  const toast = useToast();
  return useCallback(async (path, options, message) => {
    try {
      const result = await api(path, options);
      toast.success(message);
      router.refresh();
      return result;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }, [router, toast]);
}
