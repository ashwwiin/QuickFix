import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category'); // e.g. 'Electrician' or null for all

    let query = adminClient
        .from('workers')
        .select('*')
        .ilike('verification_status', 'approved') // case-insensitive match
        .eq('is_available', true);

    if (category && category !== 'All') {
        query = query.eq('service_category', category);
    }

    const { data: workers, error } = await query.order('rating', { ascending: false });
    if (error) return NextResponse.json({ workers: [] });

    if (!workers || workers.length === 0) return NextResponse.json({ workers: [] });

    // Fetch profiles for these workers
    const userIds = workers.map(w => w.user_id);
    const { data: profiles } = await adminClient
        .from('profiles')
        .select('id, name, avatar_url')
        .in('id', userIds);

    const profileMap = Object.fromEntries((profiles || []).map(p => [p.id, p]));

    const enriched = workers.map(w => ({
        ...w,
        profiles: profileMap[w.user_id] || null,
    }));

    return NextResponse.json({ workers: enriched });
}
