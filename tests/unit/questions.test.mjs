import test from 'node:test';
import assert from 'node:assert/strict';
import { isDuplicate, parseQuestions } from '../../src/lib/gemini/parse.js';
import { createRoomSchema, joinSchema, questionSchema } from '../../src/lib/validations/index.js';
import { safeNext } from '../../src/lib/safe-next.js';
import { seedChallenges } from '../../src/data/index.js';

const q = (extra = {}) => ({ question: "O'zbekiston poytaxti qaysi shahar?", options: ['Toshkent', 'Buxoro', 'Xiva', 'Nukus'], correctAnswer: 0, explanation: 'Poytaxt Toshkent.', difficulty: 'easy', category: 'Geografiya', ...extra });
const parse = (questions, options) => parseQuestions(JSON.stringify({ questions }), options);

test('yaroqli savol qabul qilinadi va aralashtirilganda javob saqlanadi', () => {
  for (let i = 0; i < 30; i++) {
    const [r] = parse([q()]).questions;
    assert.equal(r.options[r.correctAnswer], 'Toshkent');
  }
});
test('buzilgan JSON va shakl rad etiladi', () => {
  for (const raw of ['', '{', '[]', '{"questions":{}}', 'null']) assert.equal(parseQuestions(raw).questions.length, 0);
});
test("yaroqsiz savollar tashlab ketiladi, yaroqlisi qoladi", () => {
  const bad = [
    q({ options: ['A', 'B', 'C'] }), q({ options: ['A', 'B', 'C', 'D', 'E'] }), q({ options: ['A', 'a', 'C', 'D'] }), q({ correctAnswer: 4 }), q({ correctAnswer: -1 }),
    q({ correctAnswer: 1.5 }), q({ correctAnswer: '1' }), q({ correctAnswer: undefined }), q({ difficulty: 'super' }), q({ explanation: '' }), q({ question: 'Пойтахт қайси шаҳар?' }), null, 'x',
  ];
  const { questions, rejected } = parse([...bad, q()]);
  assert.equal(questions.length, 1);
  assert.equal(rejected.length, bad.length);
});
test('takror savollar chiqarib tashlanadi, limit saqlanadi', () => {
  assert.equal(parse([q(), q({ question: "Oʻzbekiston poytaxti qaysi shahar" })]).questions.length, 1);
  assert.equal(parse([q()], { exclude: ["o'zbekiston POYTAXTI qaysi shahar?!"] }).questions.length, 0);
  assert.equal(isDuplicate('Fransiya poytaxti qaysi shahar?', ['Yaponiya poytaxti qaysi shahar?']), false);
  assert.equal(parse([q(), q({ question: 'Eng uzun daryo qaysi?' }), q({ question: "Eng baland tog' qaysi?" })], { limit: 2 }).questions.length, 2);
});
test("so'ralgan qiyinlik majburan qo'llanadi", () => assert.equal(parse([q()], { difficulty: 'hard' }).questions[0].difficulty, 'hard'));
test('PIN va taxallus tozalanadi', () => {
  const v = joinSchema.parse({ pin: '123 456', nickname: '  Oʻgʻiloy\u200b ', avatar: 'bars' });
  assert.deepEqual([v.pin, v.nickname], ['123456', "O'g'iloy"]);
  assert.equal(joinSchema.safeParse({ pin: '123456', nickname: '<b>x</b>', avatar: 'bars' }).success, false);
});
test("solo xona uchun o'yinchi shart", () => {
  const base = { challengeId: '00000000-0000-4000-8000-000000000000' };
  assert.equal(createRoomSchema.safeParse({ ...base, mode: 'solo' }).success, false);
  assert.equal(createRoomSchema.safeParse({ ...base, mode: 'classic' }).success, true);
});
test("yo'naltirish faqat ichki manzilga", () => {
  for (const bad of ['//evil.uz', '/\\evil.uz', 'https://evil.uz', '', null]) assert.equal(safeNext(bad), '/host');
  assert.equal(safeNext('/admin/ai'), '/admin/ai');
});
test("boshlang'ich kontent: 10 x 15 ta yaroqli va noyob savol", () => {
  assert.equal(seedChallenges.length, 10);
  const all = seedChallenges.flatMap((c) => { assert.equal(c.questions.length, 15, c.slug); return c.questions; });
  for (const item of all) assert.deepEqual(questionSchema.parse(item).options, item.options);
  assert.equal(new Set(all.map((x) => x.question)).size, 150);
});
