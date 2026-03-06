'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Search, XCircle, Trash2, ChevronRight } from 'lucide-react';

const statusConfig = {
    pending: { cls: 'badge-pending', label: 'Pending' },
    accepted: { cls: 'badge-accepted', label: 'Accepted' },
    completed: { cls: 'badge-completed', label: 'Completed' },
    cancelled: { cls: 'badge-cancelled', label: 'Cancelled' },
    rejected: { cls: 'badge-rejected', label: 'Rejected' },
};

export default function AdminBookingsClient({ initialBookings }) {
    const [bookings, setBookings] = useState(initialBookings);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const cancelBooking = async (id) => {
        const res = await fetch('/api/admin/action', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ table: 'bookings', id, updates: { status: 'Cancelled' } }),
        });
        if (!res.ok) { toast.error('Failed to cancel'); return; }
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'Cancelled' } : b));
        toast.success('Booking cancelled');
    };

    const filtered = bookings
        .filter(b => statusFilter === 'all' || (b.status || '').toLowerCase() === statusFilter)
        .filter(b =>
            (b.customer?.name || '').toLowerCase().includes(search.toLowerCase()) ||
            (b.worker?.service_category || '').toLowerCase().includes(search.toLowerCase())
        );

    return (
        <>
            <div className="admin-header">
                <div>
                    <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, letterSpacing: '-1px' }}>Booking <span className="gradient-text">Management</span></h1>
                    <p style={{ color: '#64748b', fontSize: 14 }}>Monitor and manage all service bookings across the platform</p>
                </div>
                <div className="search-container">
                    <Search size={18} color="#94a3b8" />
                    <input className="input-field" placeholder="Search bookings..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 32, flexWrap: 'wrap' }}>
                {['all', 'pending', 'accepted', 'completed', 'cancelled'].map(s => (
                    <button key={s} onClick={() => setStatusFilter(s)} style={{ padding: '8px 18px', borderRadius: 100, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: '1px solid', borderColor: statusFilter === s ? '#3b82f6' : '#e2e8f0', background: statusFilter === s ? '#3b82f6' : '#ffffff', color: statusFilter === s ? '#ffffff' : '#64748b', transition: 'all 0.2s', boxShadow: statusFilter === s ? '0 4px 12px rgba(59,130,246,0.3)' : 'none' }}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                ))}
            </div>

            <div className="data-table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Customer</th>
                            <th>Worker / Service</th>
                            <th>Schedule</th>
                            <th>Payment</th>
                            <th>Status</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.length === 0 ? (
                            <tr><td colSpan={7} style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>No bookings found</td></tr>
                        ) : filtered.map(b => {
                            const statusLower = (b.status || 'pending').toLowerCase();
                            const badgeCls = statusLower === 'completed' ? 'success' : statusLower === 'cancelled' ? 'error' : statusLower === 'pending' ? 'warning' : 'info';
                            return (
                                <tr key={b.id}>
                                    <td data-label="Customer">
                                        <div style={{ textAlign: 'left' }}>
                                            <div style={{ fontWeight: 700, color: '#0f172a' }}>{b.customer?.name || '—'}</div>
                                            <div style={{ fontSize: 12, color: '#94a3b8' }}>ID: {b.id.slice(0, 8)}...</div>
                                        </div>
                                    </td>
                                    <td data-label="Worker / Service">
                                        <div style={{ textAlign: 'left' }}>
                                            <div style={{ fontWeight: 600, color: '#334155' }}>{b.worker?.profiles?.name || '—'}</div>
                                            <div style={{ fontSize: 12, color: '#3b82f6', fontWeight: 600 }}>{b.worker?.service_category}</div>
                                        </div>
                                    </td>
                                    <td data-label="Schedule">
                                        <div style={{ textAlign: 'left' }}>
                                            <div style={{ fontWeight: 500, color: '#475569' }}>{new Date(b.booking_date).toLocaleDateString('en-GB')}</div>
                                            <div style={{ fontSize: 12, color: '#94a3b8' }}>{b.duration} hour(s)</div>
                                        </div>
                                    </td>
                                    <td data-label="Payment">
                                        <div style={{ textAlign: 'left' }}>
                                            <div style={{ fontWeight: 800, color: '#0f172a' }}>₹{b.total_price}</div>
                                            <div style={{ fontSize: 11, color: '#16a34a', fontWeight: 700 }}>Com: ₹{Math.round(b.total_price * 0.2)}</div>
                                        </div>
                                    </td>
                                    <td data-label="Status">
                                        <span className={`status-badge ${badgeCls}`} style={{ textTransform: 'capitalize' }}>
                                            {statusLower}
                                        </span>
                                    </td>
                                    <td data-label="Actions" style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                                            {statusLower !== 'cancelled' && statusLower !== 'completed' && (
                                                <button onClick={() => cancelBooking(b.id)} style={{ padding: '8px', borderRadius: 10, border: '1px solid #fee2e2', background: '#fff', color: '#ef4444', cursor: 'pointer' }} title="Cancel Booking">
                                                    <Trash2 size={15} />
                                                </button>
                                            )}
                                            <button style={{ padding: '8px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', color: '#64748b', cursor: 'pointer' }} title="View Details">
                                                <ChevronRight size={15} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </>
    );
}
