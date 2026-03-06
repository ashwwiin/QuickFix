'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Search, Trash2 } from 'lucide-react';

export default function AdminUsersClient({ initialUsers }) {
    const [users, setUsers] = useState(initialUsers);
    const [search, setSearch] = useState('');

    const removeUser = async (id) => {
        if (!confirm('Are you sure you want to delete this user?')) return;
        const toastId = toast.loading('Deleting user...');
        const res = await fetch('/api/admin/action', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ table: 'profiles', id }),
        });
        if (res.ok) {
            setUsers(prev => prev.filter(u => u.id !== id));
            toast.success('User deleted', { id: toastId });
        } else {
            toast.error('Failed to delete user', { id: toastId });
        }
    };

    const filtered = users.filter(u =>
        (u.name || '').toLowerCase().includes(search.toLowerCase()) ||
        (u.email || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <div className="admin-header">
                <div>
                    <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, letterSpacing: '-1px' }}>User <span className="gradient-text">Management</span></h1>
                    <p style={{ color: '#64748b', fontSize: 14 }}>{filtered.length} total users registered in the system</p>
                </div>
                <div className="search-container">
                    <Search size={18} color="#94a3b8" />
                    <input className="input-field" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
            </div>

            <div className="data-table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>User Details</th>
                            <th>Contact Info</th>
                            <th>Role</th>
                            <th>Joined Date</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.length === 0 ? (
                            <tr><td colSpan={5} style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>No users found matching your search</td></tr>
                        ) : filtered.map(u => (
                            <tr key={u.id}>
                                <td data-label="User Details">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 15, flexShrink: 0, boxShadow: '0 4px 12px rgba(59,130,246,0.2)' }}>{(u.name || 'U')[0]}</div>
                                        <div style={{ textAlign: 'left' }}>
                                            <div style={{ fontWeight: 700, color: '#0f172a' }}>{u.name}</div>
                                            <div style={{ fontSize: 12, color: '#94a3b8' }}>ID: {u.id.slice(0, 8)}...</div>
                                        </div>
                                    </div>
                                </td>
                                <td data-label="Contact Info">
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{ fontWeight: 500 }}>{u.email}</div>
                                        <div style={{ fontSize: 12, color: '#64748b' }}>{u.phone || 'No phone'}</div>
                                    </div>
                                </td>
                                <td data-label="Role">
                                    <span className={`status-badge ${u.role === 'customer' ? 'info' : 'warning'}`} style={{ textTransform: 'capitalize' }}>
                                        {u.role}
                                    </span>
                                </td>
                                <td data-label="Joined Date" style={{ color: '#64748b', fontWeight: 500 }}>{new Date(u.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                                <td data-label="Actions" style={{ textAlign: 'right' }}>
                                    <button
                                        onClick={() => removeUser(u.id)}
                                        style={{ padding: '8px', borderRadius: 10, border: '1px solid #fee2e2', background: '#fff', color: '#ef4444', cursor: 'pointer', transition: 'all 0.2s' }}
                                        title="Delete User"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
