import { redirect } from 'next/navigation';
import { createServerSupabaseClient, createAdminSupabaseClient } from '@/lib/supabase-server';
import { AdminSidebar } from '@/components/AdminSidebar';
import AdminWorkersClient from './AdminWorkersClient';

export const dynamic = 'force-dynamic';

export default async function AdminWorkersPage() {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    const { data: profile } = await supabase.from('profiles').select('role, name').eq('id', user.id).single();
    if (profile?.role !== 'admin') redirect('/');

    const { adminClient } = await createAdminSupabaseClient();

    // Fetch workers and profiles separately (no FK between workers.user_id and profiles)
    const [{ data: workers }, { data: profiles }] = await Promise.all([
        adminClient.from('workers').select('*').order('created_at', { ascending: false }),
        adminClient.from('profiles').select('id, name, email, phone').eq('role', 'worker'),
    ]);

    // Merge profile data onto each worker
    const profileMap = Object.fromEntries((profiles || []).map(p => [p.id, p]));
    const workersWithProfiles = (workers || []).map(w => ({
        ...w,
        profiles: profileMap[w.user_id] || null,
    }));

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <AdminSidebar adminName={profile?.name} />
            <main className="admin-main">
                <AdminWorkersClient initialWorkers={workersWithProfiles} />
            </main>
        </div>
    );
}
