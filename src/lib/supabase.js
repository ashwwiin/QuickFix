import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Using @supabase/ssr browser client so that the session is stored in cookies
// (not localStorage), making it readable by server components via the SSR client.
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
