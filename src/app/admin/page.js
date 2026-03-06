import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createServerSupabaseClient, createAdminSupabaseClient } from '@/lib/supabase-server';
import { Users, Briefcase, CalendarCheck, DollarSign, Settings, LayoutDashboard, TrendingUp, Clock, CheckCircle } from 'lucide-react';

import { AdminSidebar } from '@/components/AdminSidebar';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    const { data: profile } = await supabase.from('profiles').select('role, name').eq('id', user.id).single();
    if (profile?.role !== 'admin') redirect('/');

    // Use admin client to bypass RLS for cross-user counts
    const { adminClient } = await createAdminSupabaseClient();

    const [
        { count: totalCustomers },
        { count: totalWorkers },
        { count: totalBookings },
        { data: payments },
        { count: completedBookings },
    ] = await Promise.all([
        adminClient.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'customer'),
        adminClient.from('workers').select('*', { count: 'exact', head: true }),
        adminClient.from('bookings').select('*', { count: 'exact', head: true }),
        adminClient.from('payments').select('amount').eq('payment_status', 'Paid'),
        adminClient.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'Completed'),
    ]);

    const totalRevenue = (payments || []).reduce((sum, p) => sum + p.amount, 0);
    const commissionEarned = Math.round(totalRevenue * 0.2);

    const kpiCards = [
        { icon: <Users size={22} />, label: 'Customers', value: (totalCustomers || 0).toLocaleString(), color: '#60a5fa', href: '/admin/users' },
        { icon: <Briefcase size={22} />, label: 'Workers', value: (totalWorkers || 0).toLocaleString(), color: '#fbbf24', href: '/admin/workers' },
        { icon: <CalendarCheck size={22} />, label: 'Bookings', value: (totalBookings || 0).toLocaleString(), color: '#4ade80', href: '/admin/bookings' },
        { icon: <DollarSign size={22} />, label: 'Revenue', value: `₹${((totalRevenue || 0) / 1000).toFixed(1)}K`, color: '#f472b6', href: '/admin/payments' },
    ];

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
            <AdminSidebar adminName={profile?.name} />

            <main className="admin-main">
                <div className="admin-header">
                    <div>
                        <h1 style={{ fontSize: 36, fontWeight: 900, marginBottom: 8, letterSpacing: '-1px' }}>Platform <span className="gradient-text">Overview</span></h1>
                        <p style={{ color: '#64748b', fontSize: 16 }}>Welcome back, {profile?.name || 'Admin'}!</p>
                    </div>
                </div>

                <div className="r-grid-4" style={{ marginBottom: 40, gap: 24 }}>
                    {kpiCards.map((card, i) => (
                        <Link key={i} href={card.href} style={{ textDecoration: 'none', display: 'block' }}>
                            <div className="admin-card" style={{ height: '100%' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                                    <div style={{ width: 48, height: 48, borderRadius: 14, background: `${card.color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color }}>{card.icon}</div>
                                </div>
                                <div style={{ fontSize: 32, fontWeight: 900, color: '#0f172a', marginBottom: 4 }}>{card.value}</div>
                                <div style={{ fontSize: 14, color: '#64748b', fontWeight: 500 }}>{card.label}</div>
                            </div>
                        </Link>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
                    {[
                        { icon: <CheckCircle size={22} />, label: 'Completed Bookings', value: (completedBookings || 0).toLocaleString(), color: '#10b981' },
                        { icon: <TrendingUp size={22} />, label: 'Commission (20%)', value: `₹${(commissionEarned / 1000).toFixed(1)}K`, color: '#f59e0b' },
                        { icon: <Clock size={22} />, label: 'Total Revenue', value: `₹${(totalRevenue / 1000).toFixed(1)}K`, color: '#3b82f6' },
                    ].map((item, i) => (
                        <div key={i} className="admin-card" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                            <div style={{ width: 56, height: 56, borderRadius: 16, background: `${item.color}10`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.color, flexShrink: 0 }}>{item.icon}</div>
                            <div>
                                <div style={{ fontSize: 26, fontWeight: 900, color: '#0f172a' }}>{item.value}</div>
                                <div style={{ fontSize: 14, color: '#64748b', fontWeight: 500 }}>{item.label}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}
