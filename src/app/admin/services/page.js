import { redirect } from 'next/navigation';
import { createServerSupabaseClient, createAdminSupabaseClient } from '@/lib/supabase-server';
import { AdminSidebar } from '@/components/AdminSidebar';
import AdminServicesClient from './AdminServicesClient';

export const dynamic = 'force-dynamic';

export default async function AdminServicesPage() {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    const { data: profile } = await supabase.from('profiles').select('role, name').eq('id', user.id).single();
    if (profile?.role !== 'admin') redirect('/');

    const { adminClient } = await createAdminSupabaseClient();
    const { data: services } = await adminClient.from('services').select('*').order('service_name');

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <AdminSidebar adminName={profile?.name} />
            <main className="admin-main">
                <AdminServicesClient initialServices={services || []} />
            </main>
        </div>
    );
}
