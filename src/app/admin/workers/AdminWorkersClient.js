'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Search } from 'lucide-react';

const verStatus = {
    pending: { cls: 'badge-pending', label: 'Pending' },
    approved: { cls: 'badge-completed', label: 'Approved' },
    rejected: { cls: 'badge-rejected', label: 'Rejected' },
    suspended: { cls: 'badge-cancelled', label: 'Suspended' },
};

export default function AdminWorkersClient({ initialWorkers }) {
    const [workers, setWorkers] = useState(initialWorkers);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const updateStatus = async (id, status) => {
        const res = await fetch('/api/admin/action', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ table: 'workers', id, updates: { verification_status: status } }),
        });
        if (!res.ok) { toast.error('Failed to update'); return; }
        setWorkers(prev => prev.map(w => w.id === id ? { ...w, verification_status: status } : w));
        toast.success(`Worker ${status}!`);
    };

    const filtered = workers
        .filter(w => statusFilter === 'all' || (w.verification_status || '').toLowerCase() === statusFilter)
        .filter(w =>
            (w.profiles?.name || '').toLowerCase().includes(search.toLowerCase()) ||
            (w.service_category || '').toLowerCase().includes(search.toLowerCase())
        );

    return (
        <>
            <div className="admin-header">
                <div>
                    <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, letterSpacing: '-1px' }}>Worker <span className="gradient-text">Management</span></h1>
                    <p style={{ color: '#64748b', fontSize: 14 }}>Manage and verify service professionals on the platform</p>
                </div>
                <div className="search-container">
                    <Search size={18} color="#94a3b8" />
                    <input className="input-field" placeholder="Search workers..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 32, flexWrap: 'wrap' }}>
                {['all', 'pending', 'approved', 'suspended', 'rejected'].map(s => (
                    <button key={s} onClick={() => setStatusFilter(s)} style={{ padding: '8px 18px', borderRadius: 100, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: '1px solid', borderColor: statusFilter === s ? '#3b82f6' : '#e2e8f0', background: statusFilter === s ? '#3b82f6' : '#ffffff', color: statusFilter === s ? '#ffffff' : '#64748b', transition: 'all 0.2s', boxShadow: statusFilter === s ? '0 4px 12px rgba(59,130,246,0.3)' : 'none' }}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                ))}
            </div>

            <div className="data-table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Worker Name</th>
                            <th>Service & Rate</th>
                            <th>Performance</th>
                            <th>Status</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.length === 0 ? (
                            <tr><td colSpan={5} style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>No workers found in this category</td></tr>
                        ) : filtered.map(w => {
                            const statusLower = (w.verification_status || 'pending').toLowerCase();
                            const badgeCls = statusLower === 'approved' ? 'success' : statusLower === 'pending' ? 'warning' : 'error';
                            return (
                                <tr key={w.id}>
                                    <td data-label="Worker Profile">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 15, flexShrink: 0, boxShadow: '0 4px 12px rgba(245,158,11,0.2)' }}>{(w.profiles?.name || 'W')[0]}</div>
                                            <div style={{ textAlign: 'left' }}>
                                                <div style={{ fontWeight: 700, color: '#0f172a' }}>{w.profiles?.name || 'Unknown'}</div>
                                                <div style={{ fontSize: 12, color: '#94a3b8' }}>{w.profiles?.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td data-label="Service & Rate">
                                        <div style={{ textAlign: 'left' }}>
                                            <div style={{ fontWeight: 600, color: '#334155' }}>{w.service_category}</div>
                                            <div style={{ fontSize: 13, color: '#16a34a', fontWeight: 700 }}>₹{w.hourly_rate}/hr</div>
                                        </div>
                                    </td>
                                    <td data-label="Performance">
                                        <div style={{ textAlign: 'left' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#f59e0b', fontWeight: 700 }}>
                                                ★ {w.rating?.toFixed(1) || 'N/A'}
                                            </div>
                                            <div style={{ fontSize: 12, color: '#94a3b8' }}>{w.location || 'No location'}</div>
                                        </div>
                                    </td>
                                    <td data-label="Status">
                                        <span className={`status-badge ${badgeCls}`} style={{ textTransform: 'capitalize' }}>
                                            {statusLower}
                                        </span>
                                    </td>
                                    <td data-label="Management" style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                            {statusLower !== 'approved' && (
                                                <button onClick={() => updateStatus(w.id, 'Approved')} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#dcfce7', color: '#15803d', cursor: 'pointer', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <CheckCircle size={14} /> Approve
                                                </button>
                                            )}
                                            {statusLower !== 'suspended' && (
                                                <button onClick={() => updateStatus(w.id, 'Suspended')} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#fee2e2', color: '#b91c1c', cursor: 'pointer', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <XCircle size={14} /> Suspend
                                                </button>
                                            )}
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
