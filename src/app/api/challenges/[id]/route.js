import { route } from '@/lib/api';
import { requireUser } from '@/lib/auth';
import { run } from '@/lib/db';
import { AppError } from '@/lib/errors';
import { getServiceSupabase } from '@/lib/supabase/server';

/** Boshlovchi faqat o'zining nashr qilinmagan challenge'ini o'chira oladi */
export const DELETE = route(async (_request, { id }) => {
  const user = await requireUser();
  const rows = await run(getServiceSupabase().from('challenges').delete().eq('id', id).eq('created_by', user.id).eq('is_published', false).select('id'));
  if (rows.length === 0) throw new AppError('NOT_FOUND');
});
