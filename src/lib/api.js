import 'server-only';
import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { AppError } from './errors';
import { rpc } from './db';
import { isConfigured } from './supabase/server';

/** Barcha API yo'llari uchun umumiy qobiq: xatolarni bir xil JSON shaklida qaytaradi */
export function route(handler) {
  return async (request, context) => {
    try {
      if (!isConfigured()) throw new AppError('SUPABASE_NOT_CONFIGURED');
      const result = await handler(request, (await context?.params) ?? {});
      return result instanceof Response ? result : NextResponse.json(result ?? { ok: true }, { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) {
      const known = error instanceof AppError ? error : new AppError('INTERNAL');
      if (known !== error) console.error('[api]', request.method, new URL(request.url).pathname, error);
      return NextResponse.json({ error: { code: known.code, message: known.message, fields: error.fields } }, { status: known.status });
    }
  };
}

export function parse(schema, value) {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const error = new AppError('INTERNAL', result.error.issues[0].message);
  error.code = 'VALIDATION';
  error.status = 422;
  error.fields = Object.fromEntries(result.error.issues.map((i) => [i.path.join('.'), i.message]));
  throw error;
}

export async function body(request, schema) {
  let json;
  try {
    json = await request.json();
  } catch {
    json = {};
  }
  return parse(schema, json);
}

/** IP manzilni ochiq saqlamaslik uchun xeshlaymiz */
export function clientKey(request) {
  const ip = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local';
  return createHash('sha256').update(ip).digest('hex').slice(0, 24);
}

export async function rateLimit(key, max, windowSeconds, { cost = 1, code = 'RATE_LIMITED' } = {}) {
  const allowed = await rpc('hit_rate_limit', { p_key: key, p_max: max, p_window_seconds: windowSeconds, p_cost: cost });
  if (!allowed) throw new AppError(code);
}
