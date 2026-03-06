'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { MapPin, Star, Clock, Briefcase, CheckCircle, ArrowLeft, Calendar } from 'lucide-react';

function StarRating({ rating, size = 18 }) {
    return (
        <span style={{ display: 'flex', gap: 2 }}>
            {[1, 2, 3, 4, 5].map(i => (
                <span key={i} style={{ color: i <= Math.round(rating) ? '#fbbf24' : '#334155', fontSize: size }}>{i <= Math.round(rating) ? '★' : '☆'}</span>
            ))}
        </span>
    );
}

export default function WorkerProfilePage() {
    const { id } = useParams();
    const { user, profile } = useAuth();
    const [worker, setWorker] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        fetch(`/api/worker/profile/${id}`)
            .then(r => r.json())
            .then(data => {
                setWorker(data.worker || null);
                setReviews(data.reviews || []);
            })
            .catch(() => setWorker(null))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 120 }}><span className="spinner" style={{ width: 48, height: 48 }} /></div>;
    if (!worker) return (
        <div style={{ padding: 60, textAlign: 'center', color: '#64748b' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>😔</div>
            <p>Worker not found.</p>
            <Link href="/workers" style={{ color: '#60a5fa', textDecoration: 'none', marginTop: 16, display: 'inline-block' }}>← Back to workers</Link>
        </div>
    );

    const name = worker.profiles?.name || 'Worker';

    return (
        <div style={{ padding: '40px 0 80px' }}>
            <div className="container">
                <Link href="/workers" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#64748b', textDecoration: 'none', fontSize: 14, marginBottom: 28 }}
                    onMouseEnter={e => e.currentTarget.style.color = '#60a5fa'}
                    onMouseLeave={e => e.currentTarget.style.color = '#64748b'}>
                    <ArrowLeft size={16} /> Back to workers
                </Link>

                <div className="layout-sidebar" style={{ alignItems: 'start' }}>
                    {/* Left column */}
                    <div>
                        {/* Profile card */}
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass" style={{ borderRadius: 20, padding: 36, marginBottom: 24 }}>
                            <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', marginBottom: 28 }}>
                                <div style={{ width: 80, height: 80, borderRadius: 20, background: 'linear-gradient(135deg, #3b82f6, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 800, color: 'white', flexShrink: 0 }}>
                                    {name[0].toUpperCase()}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                                        <div>
                                            <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 4 }}>{name}</h1>
                                            <span style={{ color: '#60a5fa', fontWeight: 600, fontSize: 15 }}>{worker.service_category}</span>
                                        </div>
                                        <span style={{ padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600, background: worker.is_available ? 'rgba(74,222,128,0.12)' : 'rgba(248,113,113,0.12)', color: worker.is_available ? '#4ade80' : '#f87171', border: `1px solid ${worker.is_available ? 'rgba(74,222,128,0.25)' : 'rgba(248,113,113,0.25)'}` }}>
                                            {worker.is_available ? '● Available Now' : '● Currently Busy'}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <StarRating rating={worker.rating || 0} size={16} />
                                            <span style={{ fontWeight: 700 }}>{worker.rating?.toFixed(1) || '0.0'}</span>
                                            <span style={{ color: '#64748b', fontSize: 13 }}>({worker.total_reviews || 0} reviews)</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: 13 }}>
                                            <MapPin size={14} /> {worker.location || 'India'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="r-grid-3 worker-stats-grid" style={{ marginBottom: 28 }}>
                                {[
                                    { icon: <Briefcase size={18} />, label: 'Experience', val: `${worker.experience} yrs` },
                                    { icon: <CheckCircle size={18} />, label: 'Jobs Done', val: worker.total_reviews || '0' },
                                    { icon: <Clock size={18} />, label: 'Hourly Rate', val: `₹${worker.hourly_rate}` },
                                ].map((stat, i) => (
                                    <div key={i} style={{ textAlign: 'center', background: '#f8fafc', borderRadius: 12, padding: '18px 12px', border: '1px solid #e2e8f0' }}>
                                        <div style={{ color: '#3b82f6', display: 'flex', justifyContent: 'center', marginBottom: 8 }}>{stat.icon}</div>
                                        <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 4, color: '#0f172a' }}>{stat.val}</div>
                                        <div style={{ fontSize: 12, color: '#475569' }}>{stat.label}</div>
                                    </div>
                                ))}
                            </div>

                            {worker.bio && (
                                <div>
                                    <h3 style={{ fontWeight: 700, marginBottom: 10, fontSize: 16 }}>About</h3>
                                    <p style={{ color: '#94a3b8', lineHeight: 1.8, fontSize: 15 }}>{worker.bio}</p>
                                </div>
                            )}
                        </motion.div>

                        {/* Reviews */}
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20, color: '#0f172a' }}>Reviews</h2>
                            {reviews.length === 0 ? (
                                <div className="glass" style={{ borderRadius: 16, padding: 32, textAlign: 'center', color: '#475569' }}>No reviews yet.</div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                    {reviews.map(r => (
                                        <div key={r.id} className="glass" style={{ borderRadius: 16, padding: 24 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                                <div>
                                                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{r.profiles?.name || 'Customer'}</div>
                                                    <StarRating rating={r.rating} size={14} />
                                                </div>
                                                <span style={{ fontSize: 12, color: '#475569' }}>
                                                    {new Date(r.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </span>
                                            </div>
                                            <p style={{ color: '#475569', fontSize: 14, lineHeight: 1.7 }}>{r.comment}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    </div>

                    {/* Booking sidebar */}
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
                        <div className="glass" style={{ borderRadius: 20, padding: 28, position: 'sticky', top: 90 }}>
                            <div style={{ textAlign: 'center', marginBottom: 24 }}>
                                <div style={{ fontSize: 32, fontWeight: 900, color: '#3b82f6', marginBottom: 4 }}>₹{worker.hourly_rate}<span style={{ fontSize: 16, color: '#64748b', fontWeight: 400 }}>/hr</span></div>
                                <p style={{ color: '#64748b', fontSize: 13 }}>Platform commission: 20%</p>
                            </div>

                            {user ? (
                                profile?.role === 'customer' || !profile ? (
                                    <Link
                                        href={`/booking/new?worker=${worker.id}`}
                                        className="btn-primary"
                                        style={{ textDecoration: 'none', width: '100%', justifyContent: 'center', padding: '14px', fontSize: 16, marginBottom: 12, display: 'flex' }}>
                                        <Calendar size={18} /> Book Now
                                    </Link>
                                ) : (
                                    <div style={{ textAlign: 'center', color: '#475569', fontSize: 14, padding: '14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10 }}>
                                        Switch to customer account to book
                                    </div>
                                )
                            ) : (
                                <Link href={`/login?redirect=/workers/${id}`} className="btn-primary" style={{ textDecoration: 'none', width: '100%', justifyContent: 'center', padding: '14px', fontSize: 16, marginBottom: 12, display: 'flex' }}>
                                    Sign in to Book
                                </Link>
                            )}

                            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 20, marginTop: 8 }}>
                                {['✓ Verified & background checked', '✓ Transparent pricing', '✓ Secure payment', '✓ Service guarantee'].map(item => (
                                    <div key={item} style={{ fontSize: 13, color: '#64748b', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <span style={{ color: '#4ade80' }}>✓</span>
                                        {item.slice(2)}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
