'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, registerSchema } from '@/lib/validations';
import { getBrowserSupabase } from '@/lib/supabase/browser';
import { Avatar } from '@/components/game/Avatar';
import { Button } from '@/components/ui/Button';
import { Input, Segmented } from '@/components/ui/Form';
import { Card, Notice } from '@/components/ui/Surface';

const MESSAGES = {
  invalid_credentials: "Email yoki parol noto'g'ri.", email_not_confirmed: 'Avval emailingizga yuborilgan havola orqali hisobni tasdiqlang.',
  user_already_exists: "Bu email bilan hisob allaqachon bor. «Kirish» bo'limidan foydalaning.", weak_password: 'Parol juda oddiy. Uzunroq parol tanlang.',
  over_request_rate_limit: "Juda ko'p urinish. Birozdan so'ng qayta urinib ko'ring.", over_email_send_rate_limit: "Juda ko'p email yuborildi. Birozdan so'ng qayta urinib ko'ring.",
  signup_disabled: "Ro'yxatdan o'tish hozir yopiq.", email_address_invalid: 'Bu email manzil qabul qilinmadi.',
};

export function AuthForm({ next, linkError }) {
  const [mode, setMode] = useState('login');
  return (
    <div className="mx-auto max-w-md px-4 pt-10 sm:pt-16">
      <div className="mb-[-14px] flex justify-center -space-x-3" aria-hidden>{['tulki', 'boyqush', 'robot'].map((a) => <Avatar key={a} name={a} className="size-16 border-4 border-bg" />)}</div>
      <Card className="p-6 pt-10 sm:p-8 sm:pt-10">
        <h1 className="mb-6 text-center font-display text-2xl font-extrabold">{mode === 'login' ? 'Xush kelibsan!' : "Boshlovchi bo'l"}</h1>
        <Segmented name="auth-mode" value={mode} onChange={setMode} options={[{ value: 'login', label: 'Kirish' }, { value: 'register', label: "Ro'yxatdan o'tish" }]} />
        <Fields key={mode} mode={mode} next={next} linkError={linkError} />
      </Card>
      <p className="mt-6 text-center text-muted">O'yinga qo'shilish yoki xona ochish uchun hisob shart emas. Hisob o'z challenge'ingni yaratish uchun kerak.</p>
    </div>
  );
}

function Fields({ mode, next, linkError }) {
  const [error, setError] = useState(linkError ? "Havola eskirgan yoki noto'g'ri. Qayta kirib ko'ring." : '');
  const [sent, setSent] = useState(false);
  const isRegister = mode === 'register';
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(isRegister ? registerSchema : loginSchema), defaultValues: { displayName: '', email: '', password: '' },
  });
  const submit = async ({ email, password, displayName }) => {
    setError('');
    const { auth } = getBrowserSupabase();
    const { data, error: failure } = isRegister
      ? await auth.signUp({ email, password, options: { data: { display_name: displayName }, emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next ?? '/host')}` } })
      : await auth.signInWithPassword({ email, password });
    if (failure) return setError(MESSAGES[failure.code] ?? "Kirib bo'lmadi. Internet aloqasini tekshirib, qayta urinib ko'ring.");
    if (!data.session) return setSent(true);
    // /login sahifasi rolga qarab kerakli panelga yo'naltiradi
    // To'liq yuklash: yangi cookie bilan barcha server komponentlari qayta chiziladi
    window.location.assign(next ?? '/login');
    await new Promise(() => {}); // sahifa almashguncha tugma band turadi
  };
  if (sent) return <Notice tone="info" className="mt-6">Emailingizga tasdiqlash havolasi yuborildi. Uni ochsangiz, hisobingiz faollashadi.</Notice>;
  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="mt-6 space-y-4">
      {isRegister && <Input label="Ism" autoComplete="name" error={errors.displayName?.message} {...register('displayName')} />}
      <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <Input label="Parol" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} error={errors.password?.message} {...register('password')} />
      <Notice>{error}</Notice>
      <Button type="submit" size="lg" loading={isSubmitting} className="w-full">{isRegister ? 'Hisob ochish' : 'Kirish'}</Button>
    </form>
  );
}
