import { createClient } from '@supabase/supabase-js';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function POST(request) {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const payload = await request.json();

    // Handle custom service actions
    if (payload.action === 'create_service') {
        const { service_name, icon, description } = payload;
        const { data, error } = await adminClient.from('services').insert({ service_name, icon, description }).select().single();
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        return NextResponse.json({ success: true, data });
    }
    if (payload.action === 'update_service') {
        const { id, service_name, icon, description } = payload;
        const { error } = await adminClient.from('services').update({ service_name, icon, description }).eq('id', id);
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        return NextResponse.json({ success: true });
    }

    // Default raw table updates
    const { table, id, updates } = payload;
    const allowedTables = ['workers', 'profiles', 'bookings'];
    if (!allowedTables.includes(table)) {
        return NextResponse.json({ error: 'Table not allowed' }, { status: 400 });
    }

    const { error } = await adminClient.from(table).update(updates).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ success: true });
}

export async function DELETE(request) {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const payload = await request.json();

    if (payload.action === 'delete_service') {
        const { error } = await adminClient.from('services').delete().eq('id', payload.id);
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        return NextResponse.json({ success: true });
    }

    const { table, id } = payload;
    const allowedTables = ['workers', 'profiles', 'bookings'];
    if (!allowedTables.includes(table)) {
        return NextResponse.json({ error: 'Table not allowed' }, { status: 400 });
    }

    const { error } = await adminClient.from(table).delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ success: true });
}
