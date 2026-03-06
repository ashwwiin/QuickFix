import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

// GET /api/worker/profile/[id] — public worker profile with reviews
export async function GET(request, { params }) {
    const { id } = await params;

    const { data: worker, error } = await adminClient
        .from('workers')
        .select('*')
        .eq('id', id)
        .single();

    if (error || !worker) {
        return NextResponse.json({ worker: null, reviews: [] }, { status: 404 });
    }

    // Fetch profile and reviews in parallel
    const [{ data: profile }, { data: reviews }] = await Promise.all([
        adminClient.from('profiles').select('id, name, avatar_url').eq('id', worker.user_id).single(),
        adminClient.from('reviews').select('*, reviewer:profiles!reviews_customer_id_fkey(name)')
            .eq('worker_id', id)
            .order('created_at', { ascending: false })
            .limit(10),
    ]);

    // Enrich reviews — reviewer profile is joined via customer_id
    // If the FK alias doesn't work, do manual enrichment
    let enrichedReviews = reviews || [];
    if (enrichedReviews.length > 0 && !enrichedReviews[0].reviewer) {
        const reviewerIds = [...new Set(enrichedReviews.map(r => r.customer_id))];
        const { data: reviewerProfiles } = await adminClient
            .from('profiles')
            .select('id, name')
            .in('id', reviewerIds);
        const reviewerMap = Object.fromEntries((reviewerProfiles || []).map(p => [p.id, p]));
        enrichedReviews = enrichedReviews.map(r => ({
            ...r,
            profiles: reviewerMap[r.customer_id] || null,
        }));
    } else {
        enrichedReviews = enrichedReviews.map(r => ({
            ...r,
            profiles: r.reviewer || null,
        }));
    }

    return NextResponse.json({
        worker: { ...worker, profiles: profile || null },
        reviews: enrichedReviews,
    });
}
