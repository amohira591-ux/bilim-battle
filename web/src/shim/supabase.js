import { createClient } from '@supabase/supabase-js';
import { SUPABASE_KEY, SUPABASE_URL } from '../config';

const client = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
export const getBrowserSupabase = () => client;
