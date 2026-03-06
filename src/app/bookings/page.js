'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { Calendar, MapPin, Clock, Star, X, ChevronRight } from 'lucide-react';

const statusConfig = {
    pending: { label: 'Pending', cls: 'badge-pending' },
    accepted: { label: 'Accepted', cls: 'badge-accepted' },
    in_progress: { label: 'In Progress', cls: 'badge-accepted' },
    completed: { label: 'Completed', cls: 'badge-completed' },
    cancelled: { label: 'Cancelled', cls: 'badge-cancelled' },
    rejected: { label: 'Rejected', cls: 'badge-rejected' },
};



export default function MyBookingsPage() {
    const { user, profile, loading: authLoading } = useAuth();
    const router = useRouter();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [reviewModal, setReviewModal] = useState(null);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

    useEffect(() => {
        if (!authLoading && !user) { router.push('/login'); return; }
        if (user && !authLoading) {
            fetchBookings();
        }
    }, [user, authLoading]);

    const fetchBookings = async () => {
        try {
            const res = await fetch('/api/bookings');
            const json = await res.json();
            setBookings(json.bookings || []);
        } catch { setBookings([]); }
        setLoading(false);
    };

    const cancelBooking = async (id) => {
        const res = await fetch('/api/bookings', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, status: 'Cancelled' }),
        });
        if (!res.ok) return toast.error('Failed to cancel');
        toast.success('Booking cancelled');
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'Cancelled' } : b));
    };

    const submitReview = async () => {
        if (!reviewModal) return;
        try {
            const res = await fetch('/api/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    booking_id: reviewModal.id,
                    customer_id: user.id,
                    worker_id: reviewModal.worker_id,
                    rating: reviewForm.rating,
                    comment: reviewForm.comment,
                })
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.error || 'Failed to submit review');

            toast.success('Review submitted!');
            setReviewModal(null);
            setReviewForm({ rating: 5, comment: '' });
        } catch (e) {
            toast.error(e.message || 'Failed to submit review');
            console.error(e);
        }
    };

    const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 120 }}><span className="spinner" style={{ width: 48, height: 48 }} /></div>;

    return (
        <div style={{ padding: '40px 0 80px' }}>
            <div className="container">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 36 }}>
                    <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 8 }}>My <span className="gradient-text">Bookings</span></h1>
                    <p style={{ color: '#64748b' }}>Track and manage all your service bookings</p>
                </motion.div>

                {/* Filter tabs */}
                <div style={{ display: 'flex', gap: 10, marginBottom: 28, overflowX: 'auto', paddingBottom: 4 }}>
                    {['all', 'pending', 'accepted', 'completed', 'cancelled'].map(f => (
                        <button key={f} onClick={() => setFilter(f)} style={{
                            padding: '8px 18px', borderRadius: 20, fontSize: 14, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap', border: 'none',
                            background: filter === f ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'rgba(255,255,255,0.05)',
                            color: filter === f ? 'white' : '#94a3b8', transition: 'all 0.2s',
                        }}>
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>

                {filtered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 80, color: '#475569' }}>
                        <div style={{ fontSize: 56, marginBottom: 16 }}>📋</div>
                        <p style={{ fontSize: 16, marginBottom: 20 }}>No {filter !== 'all' ? filter : ''} bookings yet.</p>
                        <Link href="/services" className="btn-primary" style={{ textDecoration: 'none' }}>Book a Service</Link>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {filtered.map((booking, i) => {
                            const cfg = statusConfig[booking.status] || statusConfig.pending;
                            const workerName = booking.workers?.profiles?.name || 'Worker';
                            return (
                                <motion.div key={booking.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                                    <div className="glass" style={{ borderRadius: 18, padding: 24 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                                                    <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #3b82f6, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 16 }}>
                                                        {workerName[0]}
                                                    </div>
                                                    <div>
                                                        <div style={{ fontWeight: 700, fontSize: 16 }}>{workerName}</div>
                                                        <div style={{ color: '#60a5fa', fontSize: 13 }}>{booking.workers?.service_category || 'Service'}</div>
                                                    </div>
                                                    <span className={`badge ${cfg.cls}`}>{cfg.label}</span>
                                                </div>

                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
                                                    {[
                                                        { icon: <Calendar size={13} />, val: new Date(booking.booking_date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) },
                                                        { icon: <Clock size={13} />, val: `${booking.booking_time} · ${booking.duration} hr${booking.duration > 1 ? 's' : ''}` },
                                                        { icon: <MapPin size={13} />, val: booking.location },
                                                    ].map(({ icon, val }, j) => (
                                                        <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: 13 }}>
                                                            {icon} {val}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontSize: 22, fontWeight: 800, color: '#fbbf24', marginBottom: 12 }}>₹{booking.total_price}</div>
                                                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                                                    {booking.status === 'pending' && (
                                                        <button onClick={() => cancelBooking(booking.id)} className="btn-danger" style={{ padding: '7px 14px', fontSize: 13 }}>Cancel</button>
                                                    )}
                                                    {booking.status === 'completed' && (
                                                        <button onClick={() => setReviewModal(booking)} className="btn-primary" style={{ padding: '7px 14px', fontSize: 13, gap: 6 }}>
                                                            <Star size={14} /> Review
                                                        </button>
                                                    )}
                                                    <Link href={`/bookings/${booking.id}`} className="btn-secondary" style={{ textDecoration: 'none', padding: '7px 14px', fontSize: 13, gap: 4 }}>
                                                        Details <ChevronRight size={14} />
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Review Modal */}
            <AnimatePresence>
                {reviewModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: 24 }}
                        onClick={() => setReviewModal(null)}>
                        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
                            style={{ background: '#0a1128', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, padding: 36, maxWidth: 480, width: '100%' }}
                            onClick={e => e.stopPropagation()}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                                <h2 style={{ fontWeight: 800, fontSize: 20 }}>Leave a Review</h2>
                                <button onClick={() => setReviewModal(null)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><X size={20} /></button>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Rating</label>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    {[1, 2, 3, 4, 5].map(n => (
                                        <button key={n} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: n }))} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 28, color: n <= reviewForm.rating ? '#fbbf24' : '#334155', transition: 'color 0.2s' }}>★</button>
                                    ))}
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Comment</label>
                                <textarea className="input-field" rows={4} placeholder="Share your experience with this worker..." value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} style={{ resize: 'vertical' }} />
                            </div>
                            <button onClick={submitReview} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: 15 }}>
                                Submit Review
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
