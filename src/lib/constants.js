export const MODES = {
  classic: { name: 'Classic Battle', short: 'Classic', description: "Hamma bir xil savolga javob beradi. Eng ko'p ball to'plagan yutadi." },
  speed: { name: 'Speed Battle', short: 'Speed', description: "Ball asosan tezlikka bog'liq. O'ylab o'tirma!" },
  team: { name: 'Team Battle', short: 'Team', description: "Jamoalarga bo'lining. Jamoa bali a'zolarning o'rtachasi." },
  solo: { name: 'Solo mashq', short: 'Solo', description: "Yolg'iz o'yna, xotirjam mashq qil va xatolaringdan o'rgan." },
};

export const DIFFICULTIES = { easy: 'Oson', medium: "O'rta", hard: 'Qiyin', mixed: 'Aralash' };
export const QUESTION_DIFFICULTIES = ['easy', 'medium', 'hard'];

export const TEAMS = [
  { name: 'Burgutlar', color: '#6C4AFF', ink: '#fff' },
  { name: 'Delfinlar', color: '#38BDF8', ink: '#0B1437' },
  { name: 'Sherlar', color: '#FFD43B', ink: '#2A1E00' },
  { name: "Bo'rilar", color: '#DB2777', ink: '#fff' },
];

// Javob kartalari ranglari (kontrast AA talabiga mos)
export const ANSWER_STYLES = [
  { letter: 'A', bg: '#6C4AFF', edge: '#4C2FD0', ink: '#ffffff' },
  { letter: 'B', bg: '#38BDF8', edge: '#0E8BC4', ink: '#08213A' },
  { letter: 'C', bg: '#FFD43B', edge: '#D9A800', ink: '#2A1E00' },
  { letter: 'D', bg: '#DB2777', edge: '#A3124F', ink: '#ffffff' },
];

export const AVATARS = ['bars', 'tulki', 'boyqush', 'robot', 'ajdar', 'panda', 'ayiq', 'quyon', 'qurbaqa', 'fazogir', 'mushuk', 'sher'];
export const ARTS = {
  spark: 'Uchqun', space: 'Koinot', history: 'Tarix', chip: 'Texnologiya', globe: 'Geografiya', football: 'Futbol',
  flask: 'Fan', animals: 'Hayvonlar', math: 'Matematika', cinema: 'Kino', code: 'Kod',
};
export const CATEGORY_ICONS = ['sparkles', 'rocket', 'landmark', 'cpu', 'globe', 'goal', 'flask', 'paw', 'calculator', 'film', 'code', 'music', 'book', 'palette', 'heart'];

export const AI_BATCH_SIZE = 8;
export const AI_MAX_QUESTIONS = 50;
export const PAGE_SIZE = 20;

/** Taxminiy o'yin vaqti (daqiqa): savol + natija + reyting */
export const estimateMinutes = (questions, seconds = 20) => Math.max(1, Math.round((questions * (seconds * 0.6 + 9)) / 60));
