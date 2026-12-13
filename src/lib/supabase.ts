import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// The app works in local-demo mode until these Vercel environment variables are set.
export const supabase = url && key ? createClient(url, key) : null;
