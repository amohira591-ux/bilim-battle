import { z } from 'zod';
import { AI_BATCH_SIZE, AI_MAX_QUESTIONS, ARTS, AVATARS, CATEGORY_ICONS } from '../constants.js';

/** Boshqaruv va ko'rinmas belgilarni olib tashlaydi, apostroflarni birxillashtiradi */
export const cleanText = (value) =>
  String(value)
    .normalize('NFC')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, '')
    .replace(/[ʻʼ‘’`´](?=\p{L}|\s|$)/gu, "'")
    .replace(/[^\S\n]+/g, ' ')
    .trim();

const text = (min, max, label) =>
  z.string({ error: `${label} kiritilishi shart` }).transform(cleanText).pipe(
    z.string().min(min, min === 1 ? `${label} kiritilishi shart` : `${label} kamida ${min} ta belgidan iborat bo'lsin`)
      .max(max, `${label} ${max} ta belgidan oshmasin`));

const uuid = z.guid("Noto'g'ri identifikator");
const optionalUuid = z.preprocess((v) => (v === '' || v === undefined ? null : v), uuid.nullable());
const int = (min, max, label) => z.coerce.number({ error: `${label}: son kiriting` }).int(`${label}: butun son kiriting`)
  .min(min, `${label}: kamida ${min}`).max(max, `${label}: ko'pi bilan ${max}`);

export const pinSchema = z.string().transform((v) => v.replace(/\D/g, '')).pipe(z.string().length(6, "PIN 6 ta raqamdan iborat bo'ladi"));
export const nicknameSchema = text(2, 16, 'Taxallus').pipe(z.string().regex(/^[\p{L}\p{N} _.'-]+$/u, "Faqat harf, raqam va . _ - ' belgilaridan foydalaning"));
export const avatarSchema = z.enum(AVATARS, 'Avatar tanlang');

export const joinSchema = z.object({ pin: pinSchema, nickname: nicknameSchema, avatar: avatarSchema });

export const createRoomSchema = z.object({
  challengeId: uuid,
  mode: z.enum(['classic', 'solo', 'team', 'speed']),
  visibility: z.enum(['public', 'private']).default('private'),
  maxPlayers: int(1, 100, "O'yinchilar soni").default(40),
  questionTime: int(5, 120, 'Savol vaqti').default(20),
  questionCount: int(1, 50, 'Savollar soni').default(15),
  teamCount: int(2, 4, 'Jamoalar soni').default(2),
  randomQuestions: z.boolean().default(true),
  randomAnswers: z.boolean().default(true),
  player: z.object({ nickname: nicknameSchema, avatar: avatarSchema }).nullish(),
}).refine((v) => v.mode !== 'solo' || v.player, { path: ['player'], message: "Solo o'yin uchun taxallus kerak" });

export const answerSchema = z.object({ questionIndex: z.number().int().min(0), selected: z.number().int().min(0).max(3) });
export const hostNextSchema = z.object({ version: z.number().int() });
export const kickSchema = z.object({ playerId: uuid });
export const teamSchema = z.object({ team: z.number().int().min(0).max(3) });

const uniqueOptions = (options) => new Set(options.map((o) => o.toLowerCase())).size === options.length;

export const questionSchema = z.object({
  question: text(5, 400, 'Savol'),
  options: z.array(text(1, 160, 'Variant')).length(4, "Aynan 4 ta variant bo'lishi kerak").refine(uniqueOptions, 'Variantlar takrorlanmasin'),
  correctAnswer: z.coerce.number().int().min(0).max(3),
  explanation: z.string().default('').transform(cleanText).pipe(z.string().max(800, 'Izoh 800 ta belgidan oshmasin')),
  difficulty: z.enum(['easy', 'medium', 'hard']),
});

export const bankQuestionSchema = questionSchema.extend({
  challengeId: optionalUuid,
  categoryId: optionalUuid,
  status: z.enum(['draft', 'approved']).default('approved'),
});

export const saveQuestionsSchema = z.object({
  challengeId: optionalUuid,
  categoryId: optionalUuid,
  status: z.enum(['draft', 'approved']).default('approved'),
  source: z.enum(['manual', 'ai']).default('ai'),
  questions: z.array(questionSchema).min(1, 'Kamida bitta savol kerak').max(AI_MAX_QUESTIONS),
});
export const bulkQuestionsSchema = z.object({
  ids: z.array(uuid).min(1).max(200),
  action: z.enum(['approve', 'draft', 'delete']),
});

export const challengeSchema = z.object({
  title: text(3, 80, 'Nom'),
  description: z.string().default('').transform(cleanText).pipe(z.string().max(400, 'Tavsif 400 ta belgidan oshmasin')),
  categoryId: optionalUuid,
  difficulty: z.enum(['easy', 'medium', 'hard', 'mixed']),
  art: z.enum(Object.keys(ARTS)),
  isPublished: z.boolean().default(false),
});
export const hostChallengeSchema = challengeSchema.omit({ isPublished: true }).extend({
  source: z.enum(['manual', 'ai']).default('ai'),
  questions: z.array(questionSchema).min(1, 'Kamida bitta savol kerak').max(AI_MAX_QUESTIONS),
});

export const categorySchema = z.object({
  name: text(2, 40, 'Nom'),
  icon: z.enum(CATEGORY_ICONS),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Rang #RRGGBB ko'rinishida bo'lsin"),
});

const modeScore = z.object({ base: int(0, 10000, 'Asosiy ball'), speedBonus: int(0, 10000, 'Tezlik bonusi') });
export const settingsSchema = z.object({
  scoring: z.object({
    classic: modeScore, solo: modeScore, team: modeScore, speed: modeScore,
    streakBonus: int(0, 1000, 'Ketma-ketlik bonusi'), streakMax: int(0, 20, 'Ketma-ketlik chegarasi'),
  }),
  defaultQuestionTime: int(5, 120, 'Savol vaqti'),
  defaultMaxPlayers: int(1, 100, "O'yinchilar soni"),
  maxPlayersLimit: int(2, 100, 'Eng katta xona'),
  roomTtlMinutes: int(10, 1440, 'Xona muddati'),
  revealSeconds: int(2, 30, 'Javob ekrani'),
  leaderboardSeconds: int(2, 30, 'Reyting ekrani'),
  aiDailyLimit: int(0, 10000, 'AI kunlik limiti'),
}).refine((v) => v.defaultMaxPlayers <= v.maxPlayersLimit, { path: ['defaultMaxPlayers'], message: 'Standart qiymat eng katta xonadan oshmasin' });

export const aiFormSchema = z.object({
  topic: text(2, 200, 'Mavzu'),
  count: int(1, AI_MAX_QUESTIONS, 'Savollar soni'),
  difficulty: z.enum(['easy', 'medium', 'hard', 'mixed']),
  instructions: z.string().default('').transform(cleanText).pipe(z.string().max(600, "Ko'rsatma 600 ta belgidan oshmasin")),
});
export const aiRequestSchema = aiFormSchema.extend({
  count: int(1, AI_BATCH_SIZE, 'Savollar soni'),
  exclude: z.array(z.string().max(400)).max(200).default([]),
});

export const loginSchema = z.object({ email: z.email("Email noto'g'ri"), password: z.string().min(8, "Parol kamida 8 ta belgidan iborat bo'lsin").max(72) });
export const registerSchema = loginSchema.extend({ displayName: text(2, 40, 'Ism') });
