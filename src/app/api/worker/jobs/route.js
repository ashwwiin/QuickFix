import { createClient } from '@supabase/supabase-js';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

// GET /api/worker/jobs — worker's incoming bookings with customer profile names
export async function GET(request) {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ jobs: [], worker: null }, { status: 401 });

    // Get this worker's row
    const { data: worker } = await adminClient.from('workers').select('*').eq('user_id', user.id).single();
    if (!worker) return NextResponse.json({ jobs: [], worker: null });

    // Get all bookings for this worker
    const { data: bookings } = await adminClient
        .from('bookings')
        .select('*')
        .eq('worker_id', worker.id)
        .order('booking_date', { ascending: true });

    if (!bookings || bookings.length === 0) {
        return NextResponse.json({ jobs: [], worker });
    }

    // Enrich with customer profiles
    const customerIds = [...new Set(bookings.map(b => b.customer_id).filter(Boolean))];
    const { data: profiles } = await adminClient.from('profiles').select('id, name, phone').in('id', customerIds);
    const profileMap = Object.fromEntries((profiles || []).map(p => [p.id, p]));

    const enriched = bookings.map(b => ({
        ...b,
        profiles: profileMap[b.customer_id] || null, // customer info under profiles key
    }));

    // Fetch reviews to calculate rating
    const { data: reviews } = await adminClient.from('reviews').select('rating').eq('worker_id', worker.id);
    const reviewCount = reviews?.length || 0;
    const computedRating = reviewCount > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
        : 0;

    return NextResponse.json({
        jobs: enriched,
        worker: {
            ...worker,
            computedRating,
            reviewCount
        }
    });
}

// PATCH /api/worker/jobs — worker accepts/rejects/completes a job
export async function PATCH(request) {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id, status } = await request.json();

    // Security: only the worker assigned to this booking can update it
    const { data: worker } = await adminClient.from('workers').select('id').eq('user_id', user.id).single();
    const { data: booking } = await adminClient.from('bookings').select('worker_id').eq('id', id).single();

    if (!worker || booking?.worker_id !== worker.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { error } = await adminClient.from('bookings').update({ status }).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // If completed, update payment status too
    if (status === 'completed') {
        await adminClient.from('payments').update({ payment_status: 'Paid' }).eq('booking_id', id);
    }

    return NextResponse.json({ success: true });
}
