import { NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase-server';

export async function POST(request) {
    try {
        const payload = await request.json();
        const { id, name, email, phone, role } = payload;

        if (!id || !email) {
            return NextResponse.json({ error: 'Missing required user ID or email' }, { status: 400 });
        }

        const { adminClient } = await createAdminSupabaseClient();

        const { error } = await adminClient.from('profiles').insert({
            id,
            name,
            email,
            phone,
            role: role || 'customer',
        });

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true });
    } catch (e) {
        console.error('Error inserting user profile:', e);
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
