import { redirect } from 'next/navigation';
import { createServerSupabaseClient, createAdminSupabaseClient } from '@/lib/supabase-server';
import { AdminSidebar } from '@/components/AdminSidebar';
import AdminBookingsClient from './AdminBookingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminBookingsPage() {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    const { data: profile } = await supabase.from('profiles').select('role, name').eq('id', user.id).single();
    if (profile?.role !== 'admin') redirect('/');

    const { adminClient } = await createAdminSupabaseClient();

    // Fetch bookings, then merge customer and worker profiles
    const [{ data: bookings }, { data: workers }, { data: profiles }] = await Promise.all([
        adminClient.from('bookings').select('*').order('created_at', { ascending: false }),
        adminClient.from('workers').select('id, user_id, service_category'),
        adminClient.from('profiles').select('id, name, email'),
    ]);

    const profileMap = Object.fromEntries((profiles || []).map(p => [p.id, p]));
    const workerMap = Object.fromEntries((workers || []).map(w => [w.id, w]));

    const enrichedBookings = (bookings || []).map(b => {
        const worker = workerMap[b.worker_id];
        const workerProfile = worker ? profileMap[worker.user_id] : null;
        return {
            ...b,
            customer: profileMap[b.customer_id] || null,
            worker: worker ? { ...worker, profiles: workerProfile } : null,
        };
    });

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <AdminSidebar adminName={profile?.name} />
            <main className="admin-main">
                <AdminBookingsClient initialBookings={enrichedBookings} />
            </main>
        </div>
    );
}
