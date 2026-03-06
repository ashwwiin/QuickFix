import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * Regular server client — uses anon key, subject to RLS.
 * Use this for user-specific data where RLS should apply.
 */
export async function createServerSupabaseClient() {
    const cookieStore = await cookies();
    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        {
            cookies: {
                getAll() { return cookieStore.getAll(); },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        );
                    } catch {
                        // ignored in Server Components — handled by middleware
                    }
                },
            },
        }
    );
}

/**
 * Admin server client — uses service role key, bypasses RLS.
 * Use this ONLY for admin pages that need to read all rows across all users.
 */
export async function createAdminSupabaseClient() {
    const cookieStore = await cookies();

    // Validate session first using anon key
    const anonClient = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        {
            cookies: {
                getAll() { return cookieStore.getAll(); },
                setAll() { },
            },
        }
    );

    // Use service_role key for the data-fetching client (bypasses RLS)
    const { createClient } = await import('@supabase/supabase-js');
    const adminClient = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        { auth: { autoRefreshToken: false, persistSession: false } }
    );

    return { anonClient, adminClient };
}
