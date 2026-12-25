// Foydalanish: npm run admin:create -- email@example.com kuchli-parol
// Foydalanuvchi mavjud bo'lsa, faqat admin roli beriladi (parol o'zgarmaydi).
import { adminClient, must } from './env.mjs';

const [email, password] = process.argv.slice(2);
if (!email) {
  console.error('Foydalanish: npm run admin:create -- <email> <parol>');
  process.exit(1);
}
const db = adminClient();

async function findUser() {
  for (let page = 1; ; page++) {
    const { users } = must(await db.auth.admin.listUsers({ page, perPage: 1000 }));
    const user = users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (user || users.length < 1000) return user;
  }
}

let user = await findUser();
if (!user) {
  if (!password || password.length < 8) {
    console.error("Yangi admin uchun kamida 8 belgili parol kiriting.");
    process.exit(1);
  }
  ({ user } = must(await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { display_name: 'Admin' } })));
}
must(await db.from('profiles').upsert({ id: user.id, role: 'admin' }));
console.log(`Admin tayyor: ${email}`);
