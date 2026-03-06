'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Clock, MapPin, Calendar } from 'lucide-react';



const statusConfig = {
    pending: { cls: 'badge-pending', label: 'Pending' },
    accepted: { cls: 'badge-accepted', label: 'Accepted' },
    completed: { cls: 'badge-completed', label: 'Completed' },
    rejected: { cls: 'badge-rejected', label: 'Rejected' },
};

export default function WorkerJobsPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [jobs, setJobs] = useState([]);
    const [workerId, setWorkerId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('pending');
    const [updating, setUpdating] = useState(null);

    useEffect(() => {
        if (!authLoading && !user) { router.push('/login'); return; }
        if (user && !authLoading) {
            fetchJobs();
        }
    }, [user, authLoading]);

    const fetchJobs = async () => {
        try {
            const res = await fetch('/api/worker/jobs');
            const json = await res.json();
            setWorkerId(json.worker?.id || null);
            setJobs(json.jobs || []);
        } catch { setJobs([]); }
        setLoading(false);
    };

    const updateStatus = async (id, newStatus) => {
        setUpdating(id);
        try {
            const res = await fetch('/api/worker/jobs', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: newStatus }),
            });
            if (!res.ok) throw new Error('Failed');
            setJobs(prev => prev.map(j => j.id === id ? { ...j, status: newStatus } : j));
            toast.success(`Job ${newStatus}!`);
        } catch { toast.error('Failed to update job'); }
        setUpdating(null);
    };

    const filtered = filter === 'all' ? jobs : jobs.filter(j => j.status === filter);

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 120 }}><span className="spinner" style={{ width: 48, height: 48 }} /></div>;

    return (
        <div style={{ padding: '40px 0 80px' }}>
            <div className="container">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 36 }}>
                    <h1 style={{ fontSize: 34, fontWeight: 800, marginBottom: 8 }}>Job <span className="gradient-text">Requests</span></h1>
                    <p style={{ color: '#64748b' }}>Manage incoming and past job bookings</p>
                </motion.div>

                {/* Filter tabs */}
                <div style={{ display: 'flex', gap: 10, marginBottom: 28, overflowX: 'auto' }}>
                    {['pending', 'accepted', 'completed', 'rejected', 'all'].map(f => (
                        <button key={f} onClick={() => setFilter(f)} style={{
                            padding: '8px 18px', borderRadius: 20, fontSize: 14, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap', border: 'none',
                            background: filter === f ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'rgba(0,0,0,0.04)',
                            color: filter === f ? 'white' : '#475569', transition: 'all 0.2s',
                        }}>
                            {f.charAt(0).toUpperCase() + f.slice(1)} ({jobs.filter(j => f === 'all' ? true : j.status === f).length})
                        </button>
                    ))}
                </div>

                {filtered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 80, color: '#475569' }}>
                        <div style={{ fontSize: 52, marginBottom: 16 }}>📭</div>
                        <p>No {filter} jobs right now.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {filtered.map((job, i) => {
                            const cfg = statusConfig[job.status] || statusConfig.pending;
                            return (
                                <motion.div key={job.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                                    <div className="glass" style={{ borderRadius: 18, padding: 26 }}>
                                        <div className="job-card-inner" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                                                    <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #3b82f6, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 16, flexShrink: 0 }}>
                                                        {(job.profiles?.name || 'C')[0]}
                                                    </div>
                                                    <div style={{ minWidth: 0 }}>
                                                        <div style={{ fontWeight: 700, fontSize: 16, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{job.profiles?.name || 'Customer'}</div>
                                                        <div style={{ fontSize: 13, color: '#64748b' }}>{job.profiles?.phone || ''}</div>
                                                    </div>
                                                    <span className={`badge ${cfg.cls}`} style={{ marginLeft: 'auto', flexShrink: 0 }}>{cfg.label}</span>
                                                </div>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: job.notes ? 12 : 0 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#94a3b8', fontSize: 13 }}>
                                                        <Calendar size={13} />
                                                        {new Date(job.booking_date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} at {job.booking_time}
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#94a3b8', fontSize: 13 }}>
                                                        <Clock size={13} /> {job.duration} hr{job.duration > 1 ? 's' : ''}
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#94a3b8', fontSize: 13 }}>
                                                        <MapPin size={13} /> {job.location}
                                                    </div>
                                                </div>
                                                {job.notes && (
                                                    <div style={{ fontSize: 13, color: '#475569', fontStyle: 'italic', marginTop: 8, padding: '8px 12px', background: '#f8fafc', borderRadius: 8, borderLeft: '3px solid #3b82f6' }}>
                                                        "{job.notes}"
                                                    </div>
                                                )}
                                            </div>

                                            {/* Earnings — always top-right on desktop, stacks on mobile */}
                                            <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                                <div style={{ fontSize: 22, fontWeight: 800, color: '#16a34a' }}>₹{job.worker_earnings || Math.round(job.total_price * 0.8)}</div>
                                                <div style={{ fontSize: 12, color: '#64748b' }}>your earnings</div>
                                            </div>
                                        </div>

                                        {/* Action buttons — full-width row at bottom on mobile */}
                                        {job.status === 'pending' && (
                                            <div className="job-actions" style={{ display: 'flex', gap: 10, marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                                                <button onClick={() => updateStatus(job.id, 'rejected')} className="btn-danger" style={{ flex: 1, justifyContent: 'center', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }} disabled={updating === job.id}>
                                                    <XCircle size={15} /> Reject
                                                </button>
                                                <button onClick={() => updateStatus(job.id, 'accepted')} className="btn-success" style={{ flex: 1, justifyContent: 'center', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }} disabled={updating === job.id}>
                                                    <CheckCircle size={15} /> Accept
                                                </button>
                                            </div>
                                        )}
                                        {job.status === 'accepted' && (
                                            <div className="job-actions" style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                                                <button onClick={() => updateStatus(job.id, 'completed')} className="btn-success" style={{ width: '100%', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
                                                    <CheckCircle size={15} /> Mark as Completed
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
