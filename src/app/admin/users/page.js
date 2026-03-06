import { redirect } from 'next/navigation';
import { createServerSupabaseClient, createAdminSupabaseClient } from '@/lib/supabase-server';
import { AdminSidebar } from '@/components/AdminSidebar';
import AdminUsersClient from './AdminUsersClient';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    const { data: profile } = await supabase.from('profiles').select('role, name').eq('id', user.id).single();
    if (profile?.role !== 'admin') redirect('/');

    const { adminClient } = await createAdminSupabaseClient();
    const { data: users } = await adminClient
        .from('profiles')
        .select('*')
        .neq('role', 'admin')
        .order('created_at', { ascending: false });

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <AdminSidebar adminName={profile?.name} />
            <main className="admin-main">
                <AdminUsersClient initialUsers={users || []} />
            </main>
        </div>
    );
}
