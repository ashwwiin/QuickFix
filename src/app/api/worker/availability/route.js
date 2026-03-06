import { NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase-server';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

export async function GET(request) {
    try {
        const cookieStore = await cookies();
        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
            { cookies: { get(name) { return cookieStore.get(name)?.value; } } }
        );

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { adminClient } = await createAdminSupabaseClient();

        const { data: worker } = await adminClient.from('workers').select('id, is_available').eq('user_id', user.id).single();
        if (!worker) return NextResponse.json({ error: 'Worker not found' }, { status: 404 });

        const { data: avail } = await adminClient.from('worker_availability').select('*').eq('worker_id', worker.id).single();

        return NextResponse.json({ worker, availability: avail });
    } catch (e) {
        console.error('Error fetching availability:', e);
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}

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
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { adminClient } = await createAdminSupabaseClient();

        // Ensure worker belongs to user
        const { data: worker } = await adminClient.from('workers').select('id').eq('user_id', user.id).single();
        if (!worker || worker.id !== payload.workerId) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Update worker status
        await adminClient.from('workers').update({ is_available: payload.isAvailable }).eq('id', worker.id);

        // Update or insert availability
        if (payload.availId) {
            await adminClient.from('worker_availability')
                .update({ available_days: payload.selectedDays, hours_start: payload.hoursStart, hours_end: payload.hoursEnd })
                .eq('id', payload.availId);
        } else {
            await adminClient.from('worker_availability')
                .insert({ worker_id: worker.id, available_days: payload.selectedDays, hours_start: payload.hoursStart, hours_end: payload.hoursEnd });
        }

        return NextResponse.json({ success: true });
    } catch (e) {
        console.error('Error saving availability:', e);
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
