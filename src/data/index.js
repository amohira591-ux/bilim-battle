// Boshlang'ich kontent: 10 ta challenge, har birida 15 tadan savol.
// Manba fayllarda to'g'ri javob doim birinchi yoziladi, bu yerda esa barqaror aralashtiriladi.
import koinot from './challenges/koinot-sirlari.js';
import tarix from './challenges/ozbekiston-tarixi.js';
import ai from './challenges/ai-va-texnologiyalar.js';
import geografiya from './challenges/dunyo-geografiyasi.js';
import futbol from './challenges/futbol-olami.js';
import fan from './challenges/ilm-fan-olami.js';
import hayvonot from './challenges/hayvonot-olami.js';
import matematika from './challenges/matematik-battle.js';
import kino from './challenges/kino-va-multfilmlar.js';
import dasturlash from './challenges/dasturlash-dunyosi.js';

const RAW = [
  { slug: 'koinot-sirlari', title: 'Koinot sirlari', art: 'space', category: { slug: 'astronomiya', name: 'Astronomiya', icon: 'rocket', color: '#6C4AFF' }, description: "Sayyoralar, yulduzlar va kosmik parvozlar bo'ylab sayohat.", questions: koinot },
  { slug: 'ozbekiston-tarixi', title: "O'zbekiston tarixi", art: 'history', category: { slug: 'tarix', name: 'Tarix', icon: 'landmark', color: '#0E9384' }, description: "Buyuk ajdodlar, qadimiy davlatlar va mustaqillik yo'li.", questions: tarix },
  { slug: 'ai-va-texnologiyalar', title: 'AI va texnologiyalar', art: 'chip', category: { slug: 'texnologiya', name: 'Texnologiya', icon: 'cpu', color: '#2563EB' }, description: "Sun'iy intellekt, kompyuterlar va kelajak texnologiyalari.", questions: ai },
  { slug: 'dunyo-geografiyasi', title: 'Dunyo geografiyasi', art: 'globe', category: { slug: 'geografiya', name: 'Geografiya', icon: 'globe', color: '#0284C7' }, description: "Poytaxtlar, tog'lar, okeanlar va hayratli joylar.", questions: geografiya },
  { slug: 'futbol-olami', title: 'Futbol olami', art: 'football', category: { slug: 'sport', name: 'Sport', icon: 'goal', color: '#16A34A' }, description: 'Mundiallar, afsonaviy futbolchilar va mashhur klublar.', questions: futbol },
  { slug: 'ilm-fan-olami', title: 'Ilm-fan olami', art: 'flask', category: { slug: 'fan', name: 'Fan', icon: 'flask', color: '#DB2777' }, description: 'Fizika, kimyo va biologiyaning eng qiziq savollari.', questions: fan },
  { slug: 'hayvonot-olami', title: 'Hayvonot olami', art: 'animals', category: { slug: 'tabiat', name: 'Tabiat', icon: 'paw', color: '#EA580C' }, description: "Eng tez, eng katta va eng g'aroyib jonivorlar.", questions: hayvonot },
  { slug: 'matematik-battle', title: 'Matematik Battle', art: 'math', category: { slug: 'matematika', name: 'Matematika', icon: 'calculator', color: '#7C3AED' }, description: "Tez hisobla, to'g'ri top va raqiblardan o'zib ket.", questions: matematika },
  { slug: 'kino-va-multfilmlar', title: 'Kino va multfilmlar', art: 'cinema', category: { slug: 'kongilochar', name: "Ko'ngilochar", icon: 'film', color: '#E11D48' }, description: "Sevimli qahramonlar, o'zbek kinosi va jahon durdonalari.", questions: kino },
  { slug: 'dasturlash-dunyosi', title: 'Dasturlash dunyosi', art: 'code', category: { slug: 'it', name: 'IT', icon: 'code', color: '#334155' }, description: 'Kod, algoritmlar va veb texnologiyalar bellashuvi.', questions: dasturlash },
];

function hash(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0;
  return h;
}

function toQuestion([question, correct, w1, w2, w3, explanation, difficulty], index, slug) {
  const options = [w1, w2, w3];
  const correctAnswer = hash(question) % 4;
  options.splice(correctAnswer, 0, correct);
  return { seedKey: `${slug}-${String(index + 1).padStart(2, '0')}`, question, options, correctAnswer, explanation, difficulty };
}

export const seedChallenges = RAW.map(({ questions, ...challenge }) => ({
  ...challenge,
  difficulty: 'mixed',
  questions: questions.map((q, i) => toQuestion(q, i, challenge.slug)),
}));

export const seedCategories = seedChallenges.map((c) => c.category);
