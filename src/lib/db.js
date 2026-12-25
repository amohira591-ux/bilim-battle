import 'server-only';
import { fromDbError } from './errors';
import { getServiceSupabase } from './supabase/server';

/** Supabase so'rovini kutadi, xatoni AppError sifatida tashlaydi */
export async function run(query) {
  const { data, error, count } = await query;
  if (error) throw fromDbError(error);
  return count === null || count === undefined ? data : { rows: data ?? [], count };
}
export const rpc = (name, args) => run(getServiceSupabase().rpc(name, args));
