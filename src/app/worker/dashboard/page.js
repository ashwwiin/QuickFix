'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Briefcase, CheckCircle, Clock, DollarSign, Star, TrendingUp, ChevronRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';



const statusConfig = {
    pending: { cls: 'badge-pending', label: 'Pending' },
    accepted: { cls: 'badge-accepted', label: 'Accepted' },
    completed: { cls: 'badge-completed', label: 'Completed' },
    rejected: { cls: 'badge-rejected', label: 'Rejected' },
};

export default function WorkerDashboard() {
    const { user, profile, loading: authLoading } = useAuth();
    const router = useRouter();
    const [workerData, setWorkerData] = useState(null);
    const [stats, setStats] = useState({ totalJobs: 0, completedJobs: 0, earnings: 0, rating: 0, reviewCount: 0, pending: 0 });
    const [recentJobs, setRecentJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) { router.push('/login'); return; }
        if (user && !authLoading) {
            fetchDashboard();
        }
    }, [user, authLoading]);

    const fetchDashboard = async () => {
        try {
            const res = await fetch('/api/worker/jobs');
            const json = await res.json();
            if (json.worker) {
                setWorkerData(json.worker);
                const jobs = json.jobs || [];
                setRecentJobs(jobs.slice(0, 5));
                const completed = jobs.filter(b => (b.status || '').toLowerCase() === 'completed');
                const totalEarnings = completed.reduce((sum, b) => sum + (b.worker_earnings || 0), 0);
                setStats({
                    totalJobs: jobs.length,
                    completedJobs: completed.length,
                    earnings: totalEarnings,
                    rating: json.worker.computedRating || 0,
                    reviewCount: json.worker.reviewCount || 0,
                    pending: jobs.filter(b => (b.status || '').toLowerCase() === 'pending').length
                });
            } else {
                setStats({ totalJobs: 0, completedJobs: 0, earnings: 0, rating: 0, reviewCount: 0, pending: 0 });
            }
        } catch {
            setRecentJobs([]);
            setStats({ totalJobs: 0, completedJobs: 0, earnings: 0, rating: 0, reviewCount: 0, pending: 0 });
        }
        setLoading(false);
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 120 }}><span className="spinner" style={{ width: 48, height: 48 }} /></div>;

    const statCards = [
        { icon: <Briefcase size={20} />, label: 'Total Jobs', value: stats.totalJobs, color: '#60a5fa' },
        { icon: <CheckCircle size={20} />, label: 'Completed', value: stats.completedJobs, color: '#4ade80' },
        { icon: <DollarSign size={20} />, label: 'Total Earned', value: `₹${stats.earnings.toLocaleString()}`, color: '#fbbf24' },
        {
            icon: <Star size={20} />,
            label: `Rating (${stats.reviewCount} ${stats.reviewCount === 1 ? 'review' : 'reviews'})`,
            value: stats.reviewCount > 0 ? `${stats.rating.toFixed(1)} ★` : 'New',
            color: '#f472b6'
        },
    ];

    return (
        <div style={{ padding: '40px 0 80px' }}>
            <div className="container">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 40 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                        <div>
                            <h1 style={{ fontSize: 34, fontWeight: 800, marginBottom: 6 }}>
                                Welcome, <span className="gradient-text">{profile?.name?.split(' ')[0] || 'Worker'}</span> 👋
                            </h1>
                            <p style={{ color: '#64748b' }}>{workerData?.service_category || 'Professional'} · {workerData?.location || ''}</p>
                        </div>
                        {workerData?.verification_status === 'pending' && (
                            <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 12, padding: '10px 16px', fontSize: 13, color: '#d97706', fontWeight: 600 }}>
                                ⏳ Profile under review
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Stats */}
                <div className="r-grid-4 admin-stats-grid" style={{ marginBottom: 36 }}>
                    {statCards.map((s, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                            <div className="glass" style={{ borderRadius: 16, padding: '20px 22px' }}>
                                <div style={{ color: s.color, marginBottom: 12 }}>{s.icon}</div>
                                <div style={{ fontSize: 26, fontWeight: 800, marginBottom: 4, color: s.color }}>{s.value}</div>
                                <div style={{ fontSize: 13, color: '#64748b' }}>{s.label}</div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Navigation cards */}
                <div className="r-grid-3" style={{ marginBottom: 36 }}>
                    {[
                        { href: '/worker/jobs', icon: '📋', title: 'Job Requests', desc: `${stats.pending} pending`, color: '#d97706' },
                        { href: '/worker/availability', icon: '🗓️', title: 'My Availability', desc: 'Set your schedule', color: '#3b82f6' },
                        { href: '/worker/earnings', icon: '💰', title: 'Earnings', desc: 'View payment history', color: '#16a34a' },
                    ].map(item => (
                        <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }}>
                            <div className="card" style={{ padding: '24px 20px', cursor: 'pointer' }}>
                                <div style={{ fontSize: 32, marginBottom: 12 }}>{item.icon}</div>
                                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4, color: item.color }}>{item.title}</div>
                                <div style={{ fontSize: 13, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                                    {item.desc} <ChevronRight size={13} />
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Recent Jobs */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                        <h2 style={{ fontSize: 20, fontWeight: 700 }}>Recent Jobs</h2>
                        <Link href="/worker/jobs" style={{ color: '#3b82f6', fontSize: 14, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>View all <ChevronRight size={14} /></Link>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {recentJobs.map(job => {
                            const cfg = statusConfig[job.status] || statusConfig.pending;
                            return (
                                <div key={job.id} className="glass" style={{ borderRadius: 14, padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                                    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                                        <div style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg, #3b82f6, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>
                                            {(job.profiles?.name || 'C')[0]}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: 15 }}>{job.profiles?.name || 'Customer'}</div>
                                            <div style={{ fontSize: 12, color: '#64748b' }}>
                                                {new Date(job.booking_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                        <span className={`badge ${cfg.cls}`}>{cfg.label}</span>
                                        <span style={{ fontWeight: 700, color: '#16a34a', fontSize: 16 }}>₹{job.worker_earnings || Math.round(job.total_price * 0.8)}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
