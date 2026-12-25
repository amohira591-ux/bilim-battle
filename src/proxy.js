import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

// Auth tokenini yangilaydi va himoyalangan sahifalarni tezkor tekshiradi.
// Yakuniy ruxsat tekshiruvi har bir sahifa va API yo'lida alohida bajariladi (src/lib/auth.js).
export async function proxy(request) {
  let response = NextResponse.next({ request });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return response;

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    const url = request.nextUrl.clone();
    url.search = '';
    url.searchParams.set('next', request.nextUrl.pathname);
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = { matcher: ['/admin/:path*', '/host/create'] };
