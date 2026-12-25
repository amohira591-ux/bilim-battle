import { body, rateLimit, route } from '@/lib/api';
import { requireUser } from '@/lib/auth';
import { AppError } from '@/lib/errors';
import { generateQuestions } from '@/lib/gemini/generate';
import { aiRequestSchema } from '@/lib/validations';
import { adminSettings } from '@/services/admin';

// Bitta so'rov ko'pi bilan 8 ta savol yaratadi. Katta to'plamni mijoz bo'lib-bo'lib so'raydi,
// shuning uchun serverless vaqt chegarasidan oshmaydi va jarayon foizi haqiqiy bo'ladi.
export const maxDuration = 60;

export const POST = route(async (request) => {
  const user = await requireUser();
  const input = await body(request, aiRequestSchema);
  if (!process.env.GEMINI_API_KEY) throw new AppError('AI_NOT_CONFIGURED');
  await rateLimit(`ai:${user.id}`, 25, 600);
  const { aiDailyLimit } = await adminSettings();
  await rateLimit('ai:global', aiDailyLimit, 86_400, { code: 'AI_DAILY_LIMIT' });
  return { questions: await generateQuestions(input) };
});
