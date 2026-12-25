// Bazadan va API'dan qaytadigan xato kodlari -> [HTTP holati, o'zbekcha matn]
const ERRORS = {
  ROOM_NOT_FOUND: [404, "Bunday PIN bilan faol xona topilmadi. Raqamlarni tekshirib ko'ring."],
  ROOM_CLOSED: [410, "Bu xona yopilgan yoki muddati tugagan."],
  ROOM_FULL: [409, "Xona to'lgan. Boshlovchidan joy ochishni so'rang."],
  GAME_ALREADY_STARTED: [409, "O'yin allaqachon boshlangan. Keyingi raundni kuting."],
  NICKNAME_TAKEN: [409, 'Bu taxallus xonada band. Boshqasini tanlang.'],
  NOT_IN_ROOM: [403, "Siz bu xonada emassiz. PIN orqali qo'shiling."],
  NOT_HOST: [403, 'Bu amalni faqat boshlovchi bajara oladi.'],
  NO_PLAYERS: [409, "Boshlash uchun kamida bitta o'yinchi kerak."],
  NEED_TWO_TEAMS: [409, "Team Battle uchun kamida ikki jamoada o'yinchi bo'lishi kerak."],
  ANSWER_CLOSED: [409, 'Bu savolga javob qabul qilish yakunlangan.'],
  ANSWER_LATE: [409, "Vaqt tugadi, javob qabul qilinmadi."],
  ALREADY_ANSWERED: [409, 'Bu savolga allaqachon javob bergansiz.'],
  CHALLENGE_NOT_FOUND: [404, 'Challenge topilmadi.'],
  NO_QUESTIONS: [409, "Bu challenge'da tasdiqlangan savollar yo'q."],
  PIN_UNAVAILABLE: [503, "Bo'sh PIN topilmadi. Birozdan so'ng qayta urinib ko'ring."],
  BAD_ACTION: [400, "Bu amalni hozir bajarib bo'lmaydi."],
  NOT_FOUND: [404, "Ma'lumot topilmadi."],
  DUPLICATE: [409, 'Bunday yozuv allaqachon mavjud.'],
  UNAUTHORIZED: [401, 'Avval hisobingizga kiring.'],
  FORBIDDEN: [403, "Bu amal uchun ruxsatingiz yo'q."],
  RATE_LIMITED: [429, "Juda ko'p so'rov yuborildi. Birozdan so'ng qayta urinib ko'ring."],
  AI_DAILY_LIMIT: [429, "Bugungi AI limiti tugadi. Ertaga qayta urinib ko'ring."],
  AI_NOT_CONFIGURED: [503, "AI hali ulanmagan: serverda GEMINI_API_KEY sozlanmagan."],
  AI_FAILED: [502, "AI yaroqli savollar qaytara olmadi. Mavzuni aniqroq yozib, qayta urinib ko'ring."],
  AI_BUSY: [503, "AI xizmati hozir band. Birozdan so'ng qayta urinib ko'ring."],
  AI_KEY_INVALID: [502, "Gemini kaliti rad etildi. GEMINI_API_KEY qiymatini tekshiring."],
  SUPABASE_NOT_CONFIGURED: [503, "Ma'lumotlar bazasi hali ulanmagan. Supabase o'zgaruvchilarini sozlang."],
  INTERNAL: [500, "Kutilmagan xatolik yuz berdi. Qayta urinib ko'ring."],
};

export class AppError extends Error {
  constructor(code, message) {
    const [status, text] = ERRORS[code] ?? ERRORS.INTERNAL;
    super(message ?? text);
    this.code = ERRORS[code] ? code : 'INTERNAL';
    this.status = status;
  }
}

/** Postgres/PostgREST xatosini tushunarli AppError'ga aylantiradi */
export function fromDbError(error) {
  if (ERRORS[error.message]) return new AppError(error.message);
  if (error.code === '23505') return new AppError('DUPLICATE');
  if (error.code === '23503') return new AppError('NOT_FOUND');
  if (error.code === 'PGRST116') return new AppError('NOT_FOUND');
  console.error('[db]', error.code, error.message, error.details ?? '');
  return new AppError('INTERNAL');
}
