import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

// Called from worker registration page to insert the workers row (bypasses RLS)
export async function POST(request) {
    const body = await request.json();
    const { user_id, service_category, experience, hourly_rate, bio, location, service_radius } = body;

    if (!user_id || !service_category) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Lookup service ID securely on backend
    const { data: serviceData } = await adminClient.from('services').select('id').eq('service_name', service_category).single();
    const resolvedServiceId = serviceData?.id || null;

    const { data, error } = await adminClient.from('workers').insert({
        user_id,
        service_category,
        service_id: resolvedServiceId,
        experience: parseInt(experience) || 0,
        hourly_rate: parseFloat(hourly_rate) || 0,
        bio: bio || '',
        location: location || '',
        service_radius: parseInt(service_radius) || 10,
        verification_status: 'Pending',
    }).select().single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ data });
}
