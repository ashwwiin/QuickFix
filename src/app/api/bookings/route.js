import { createClient } from '@supabase/supabase-js';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

// GET /api/bookings — customer's bookings with worker name
export async function GET(request) {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ bookings: [] }, { status: 401 });

    const { data: bookings } = await adminClient
        .from('bookings')
        .select('*')
        .eq('customer_id', user.id)
        .order('created_at', { ascending: false });

    if (!bookings || bookings.length === 0) return NextResponse.json({ bookings: [] });

    // Enrich with worker + worker's profile name
    const workerIds = [...new Set(bookings.map(b => b.worker_id).filter(Boolean))];
    const { data: workers } = await adminClient.from('workers').select('id, user_id, service_category, hourly_rate').in('id', workerIds);
    const workerMap = Object.fromEntries((workers || []).map(w => [w.id, w]));

    const workerUserIds = (workers || []).map(w => w.user_id);
    const { data: profiles } = await adminClient.from('profiles').select('id, name').in('id', workerUserIds);
    const profileMap = Object.fromEntries((profiles || []).map(p => [p.id, p]));

    const enriched = bookings.map(b => {
        const w = workerMap[b.worker_id];
        return {
            ...b,
            workers: w ? { ...w, profiles: profileMap[w.user_id] || null } : null,
        };
    });

    return NextResponse.json({ bookings: enriched });
}

// POST /api/bookings — create a new booking
export async function POST(request) {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { worker_id, booking_date, booking_time, duration, location, notes, booking_type, payment_method } = body;

    // Fetch worker to calculate price
    const { data: worker } = await adminClient.from('workers').select('hourly_rate').eq('id', worker_id).single();
    const total_price = (worker?.hourly_rate || 0) * duration;
    const platform_commission = Math.round(total_price * 0.2);
    const worker_earnings = total_price - platform_commission;

    const { data: booking, error } = await adminClient.from('bookings').insert({
        customer_id: user.id,
        worker_id,
        booking_date,
        booking_time,
        duration,
        location,
        notes: notes || '',
        booking_type: booking_type || 'scheduled',
        status: 'pending',
        total_price,
        platform_commission,
        worker_earnings,
    }).select().single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Create payment record
    await adminClient.from('payments').insert({
        booking_id: booking.id,
        amount: total_price,
        payment_method: payment_method || 'cash',
        payment_status: 'Pending',
    });

    return NextResponse.json({ booking });
}

// PATCH /api/bookings — update booking status (cancel by customer)
export async function PATCH(request) {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id, status } = await request.json();

    // Security: customer can only cancel their own bookings
    const { data: booking } = await adminClient.from('bookings').select('customer_id').eq('id', id).single();
    if (booking?.customer_id !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { error } = await adminClient.from('bookings').update({ status }).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ success: true });
}
