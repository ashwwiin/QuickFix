import { redirect } from 'next/navigation';
import { createServerSupabaseClient, createAdminSupabaseClient } from '@/lib/supabase-server';
import { AdminSidebar } from '@/components/AdminSidebar';
import { TrendingUp, DollarSign, PieChart } from 'lucide-react';

export const dynamic = 'force-dynamic';

const methodIcon = { upi: '📱', credit_card: '💳', debit_card: '🏦', cash: '💵' };

const statusBadge = (s) => {
    const l = (s || '').toLowerCase();
    if (l === 'paid') return 'badge-completed';
    if (l === 'failed') return 'badge-cancelled';
    return 'badge-pending';
};

export default async function AdminPaymentsPage() {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    const { data: profile } = await supabase.from('profiles').select('role, name').eq('id', user.id).single();
    if (profile?.role !== 'admin') redirect('/');

    const { adminClient } = await createAdminSupabaseClient();

    const [{ data: payments }, { data: bookings }, { data: workers }, { data: profiles }] = await Promise.all([
        adminClient.from('payments').select('*').order('created_at', { ascending: false }),
        adminClient.from('bookings').select('id, customer_id, worker_id, total_price, platform_commission'),
        adminClient.from('workers').select('id, user_id'),
        adminClient.from('profiles').select('id, name'),
    ]);

    const profileMap = Object.fromEntries((profiles || []).map(p => [p.id, p]));
    const workerMap = Object.fromEntries((workers || []).map(w => [w.id, w]));
    const bookingMap = Object.fromEntries((bookings || []).map(b => [b.id, b]));

    const enrichedPayments = (payments || []).map(p => {
        const booking = bookingMap[p.booking_id];
        const worker = booking ? workerMap[booking.worker_id] : null;
        return {
            ...p,
            bookings: booking ? {
                ...booking,
                customer: booking ? profileMap[booking.customer_id] : null,
                worker: worker ? { profiles: profileMap[worker.user_id] } : null,
            } : null,
        };
    });

    const paid = enrichedPayments.filter(p => (p.payment_status || '').toLowerCase() === 'paid');
    const totalRevenue = paid.reduce((s, p) => s + p.amount, 0);
    const totalCommission = paid.reduce((s, p) => s + (p.bookings?.platform_commission || Math.round(p.amount * 0.2)), 0);

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
            <AdminSidebar adminName={profile?.name} />
            <main className="admin-main">
                <div className="admin-header">
                    <div>
                        <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, letterSpacing: '-1px' }}>Payment <span className="gradient-text">Reports</span></h1>
                        <p style={{ color: '#64748b', fontSize: 14 }}>{enrichedPayments.length} total transactions processed</p>
                    </div>
                </div>

                <div className="r-grid-3" style={{ marginBottom: 40 }}>
                    {[
                        { icon: <DollarSign size={20} />, label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, color: '#16a34a' },
                        { icon: <TrendingUp size={20} />, label: 'Total Commission', value: `₹${totalCommission.toLocaleString()}`, color: '#f59e0b' },
                        { icon: <PieChart size={20} />, label: 'Transactions', value: paid.length, color: '#3b82f6' },
                    ].map((k, i) => (
                        <div key={i} className="admin-card" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                            <div style={{ width: 48, height: 48, borderRadius: 14, background: `${k.color}10`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: k.color }}>{k.icon}</div>
                            <div>
                                <div style={{ fontSize: 24, fontWeight: 900, color: '#0f172a' }}>{k.value}</div>
                                <div style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>{k.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="data-table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Client Info</th>
                                <th>Professional</th>
                                <th>Amount</th>
                                <th>Commission</th>
                                <th>Method</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right' }}>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {enrichedPayments.length === 0 ? (
                                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>No payment records found</td></tr>
                            ) : enrichedPayments.map(p => {
                                const statusLower = (p.payment_status || '').toLowerCase();
                                const badgeCls = statusLower === 'paid' ? 'success' : statusLower === 'failed' ? 'error' : 'warning';
                                return (
                                    <tr key={p.id}>
                                        <td data-label="Client Info">
                                            <div style={{ textAlign: 'left' }}>
                                                <div style={{ fontWeight: 700, color: '#0f172a' }}>{p.bookings?.customer?.name || '—'}</div>
                                                <div style={{ fontSize: 12, color: '#94a3b8' }}>Trans ID: {p.id.slice(0, 8)}...</div>
                                            </div>
                                        </td>
                                        <td data-label="Professional">
                                            <div style={{ fontWeight: 600, color: '#334155', textAlign: 'left' }}>{p.bookings?.worker?.profiles?.name || '—'}</div>
                                        </td>
                                        <td data-label="Amount" style={{ color: '#0f172a', fontWeight: 800 }}>₹{p.amount}</td>
                                        <td data-label="Commission" style={{ color: '#16a34a', fontWeight: 700 }}>₹{p.bookings?.platform_commission || Math.round(p.amount * 0.2)}</td>
                                        <td data-label="Method" style={{ fontSize: 18 }} title={p.payment_method}>{methodIcon[p.payment_method] || '💰'}</td>
                                        <td data-label="Status">
                                            <span className={`status-badge ${badgeCls}`} style={{ textTransform: 'capitalize' }}>
                                                {statusLower}
                                            </span>
                                        </td>
                                        <td data-label="Date" style={{ color: '#64748b', fontWeight: 500, textAlign: 'right' }}>{new Date(p.created_at).toLocaleDateString('en-GB')}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
}
