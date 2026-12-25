// Gemini javobini tekshirish. Tarmoqqa bog'liq emas, shuning uchun alohida test qilinadi.
import { questionSchema } from '../validations/index.js';

export const fingerprint = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

const words = (text) => new Set(text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? []);

/** Aynan bir xil yoki so'zlari deyarli bir xil savollarni aniqlaydi */
export function isDuplicate(question, existing) {
  const key = fingerprint(question);
  const a = words(question);
  return existing.some((other) => {
    if (fingerprint(other) === key) return true;
    const b = words(other);
    if (Math.min(a.size, b.size) < 4) return false;
    const common = [...a].filter((w) => b.has(w)).length;
    return common / (a.size + b.size - common) >= 0.85;
  });
}

const CYRILLIC = /\p{Script=Cyrillic}/u;

/**
 * Xom matndan faqat yaroqli, takrorlanmagan savollarni qaytaradi.
 * JSON buzilgan bo'lsa bo'sh ro'yxat va sabab qaytadi, chaqiruvchi qayta urinadi.
 */
export function parseQuestions(raw, { exclude = [], limit = Infinity, difficulty = 'mixed', random = Math.random } = {}) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { questions: [], rejected: ["JSON formati noto'g'ri"] };
  }
  if (!Array.isArray(data?.questions)) return { questions: [], rejected: ["questions massivi yo'q"] };

  const questions = [];
  const rejected = [];
  for (const item of data.questions) {
    if (questions.length >= limit) break;
    // correctAnswer aynan butun son bo'lishi shart: "1" yoki true qabul qilinmaydi
    const result = questionSchema.safeParse(item);
    if (!result.success || !Number.isInteger(item.correctAnswer)) {
      rejected.push(result.error?.issues[0].message ?? "correctAnswer noto'g'ri");
      continue;
    }
    const q = result.data;
    if (!q.explanation) { rejected.push("Izoh yo'q"); continue; }
    if (CYRILLIC.test(q.question + q.options.join('') + q.explanation)) { rejected.push('Kirill yozuvi'); continue; }
    if (isDuplicate(q.question, [...exclude, ...questions.map((x) => x.question)])) { rejected.push('Takroriy savol'); continue; }
    if (difficulty !== 'mixed') q.difficulty = difficulty;
    const category = typeof item.category === 'string' ? item.category.trim().slice(0, 40) : '';
    questions.push({ ...shuffleOptions(q, random), category });
  }
  return { questions, rejected };
}

/** Modellar to'g'ri javobni ko'pincha bir joyga qo'yadi, shuning uchun variantlar aralashtiriladi */
function shuffleOptions(q, random) {
  const order = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { ...q, options: order.map((i) => q.options[i]), correctAnswer: order.indexOf(q.correctAnswer) };
}
