// Gemini o'rnini bosuvchi mahalliy server: qayta urinish mantig'ini kalitsiz tekshirish uchun.
// GOOGLE_GEMINI_BASE_URL=http://127.0.0.1:4599 bilan ishlating. Har uchinchi so'rovda ataylab buzilgan javob beradi.
import { createServer } from 'node:http';

let calls = 0;
let serial = 0;
createServer(async (req, res) => {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  calls += 1;
  const body = JSON.parse(raw || '{}');
  const count = Number(/aynan (\d+) ta/.exec(JSON.stringify(body.input))?.[1] ?? 1);
  const questions = Array.from({ length: count }, () => {
    serial += 1;
    return { question: `Namuna ${serial}: ${serial} + ${serial * 3} nechaga teng?`, options: [serial * 4, serial * 4 + 1, serial * 4 + 2, serial * 4 + 3].map(String), correctAnswer: 0, explanation: `${serial} + ${serial * 3} = ${serial * 4}.`, difficulty: ['easy', 'medium', 'hard'][serial % 3], category: 'Sinov' };
  });
  if (calls % 3 === 1 && questions.length > 1) questions[0].options.pop(); // yetishmaydigan savol qayta so'ralishi kerak
  const text = calls % 3 === 2 ? '{"questions": [' : JSON.stringify({ questions });
  console.log(req.method, req.url, 'model:', body.model, 'count:', count, 'schema:', Boolean(body.response_format));
  await new Promise((r) => setTimeout(r, 500));
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ id: `mock-${calls}`, object: 'interaction', status: 'completed', model: body.model, steps: [{ type: 'model_output', content: [{ type: 'text', text }] }] }));
}).listen(4599, '127.0.0.1', () => console.log('Gemini mock: http://127.0.0.1:4599'));
