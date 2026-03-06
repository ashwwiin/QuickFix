import { NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase-server';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

export async function POST(request) {
    try {
        const payload = await request.json();

        const cookieStore = await cookies();
        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
            { cookies: { get(name) { return cookieStore.get(name)?.value; } } }
        );

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { adminClient } = await createAdminSupabaseClient();

        // Insert review using admin client to easily bypass any RLS insert blocks 
        // while we ensure they are the correct user
        if (payload.customer_id !== user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const { data, error } = await adminClient
            .from('reviews')
            .insert({
                booking_id: payload.booking_id,
                customer_id: payload.customer_id,
                worker_id: payload.worker_id,
                rating: payload.rating,
                comment: payload.comment || null
            })
            .select('*')
            .single();

        if (error) throw error;

        return NextResponse.json({ review: data });
    } catch (e) {
        console.error('Error submitting review:', e);
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
