import { NextResponse } from 'next/server';
import { getSessionSupabase } from '@/lib/supabase/server';
import { safeNext } from '@/lib/safe-next';

/** Email tasdiqlash havolasi shu yerga qaytadi */
export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  if (code) {
    const supabase = await getSessionSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext(url.searchParams.get('next')), url.origin));
  }
  return NextResponse.redirect(new URL('/login?error=link', url.origin));
}
