'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { Calendar, Clock, MapPin, FileText, ArrowLeft, CreditCard } from 'lucide-react';
import Link from 'next/link';

const paymentMethods = [
    { id: 'cash', label: 'Cash on Service', icon: '💵' },
    { id: 'upi', label: 'UPI', icon: '📱' },
    { id: 'credit_card', label: 'Credit Card', icon: '💳' },
    { id: 'debit_card', label: 'Debit Card', icon: '🏦' },
];



function BookingContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { user, profile, loading: authLoading } = useAuth();
    const workerId = searchParams.get('worker');

    const [worker, setWorker] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        date: '', time: '', duration: 2, location: '', notes: '',
        booking_type: 'scheduled', payment_method: 'cash',
    });

    useEffect(() => {
        if (!authLoading && !user) { router.push('/login'); return; }

        const fetchWorker = async () => {
            if (!user) return;
            try {
                const res = await fetch(`/api/worker/profile/${workerId}`);
                const json = await res.json();
                if (!json.worker) setWorker(null);
                else setWorker({ ...json.worker, name: json.worker.profiles?.name });
            } catch { setWorker(null); }
            setLoading(false);
        };
        if (workerId && user && !authLoading) fetchWorker();
        else if (!authLoading) setLoading(false);
    }, [workerId, user, authLoading, router]);

    const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

    const totalPrice = worker ? (form.duration * worker.hourly_rate) : 0;
    const commission = Math.round(totalPrice * 0.2);
    const workerEarnings = totalPrice - commission;

    // UUID pattern — Supabase uses UUIDs; demo IDs are short integers like '1','2'
    const isRealWorker = workerId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(workerId);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.date || !form.time || !form.location) return toast.error('Please fill all required fields');
        setSubmitting(true);
        try {
            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    worker_id: workerId,
                    booking_date: form.date,
                    booking_time: form.time,
                    duration: form.duration,
                    location: form.location,
                    notes: form.notes,
                    booking_type: form.booking_type,
                    payment_method: form.payment_method,
                }),
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.error || 'Failed to create booking');
            toast.success('Booking confirmed! Waiting for worker to accept.');
            router.push('/bookings');
        } catch (err) {
            toast.error(err.message || 'Failed to create booking. Please try again.', { duration: 6000 });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 120 }}><span className="spinner" style={{ width: 48, height: 48 }} /></div>;

    return (
        <div style={{ padding: '40px 0 80px' }}>
            <div className="container">
                <Link href={workerId ? `/workers/${workerId}` : '/workers'} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#64748b', textDecoration: 'none', fontSize: 14, marginBottom: 28 }}>
                    <ArrowLeft size={16} /> Back
                </Link>

                <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: 36, fontWeight: 800, marginBottom: 8, letterSpacing: '-1px' }}>
                    New Booking
                </motion.h1>
                <p style={{ color: '#64748b', marginBottom: 40 }}>Schedule a service with your chosen professional</p>

                <div className="layout-sidebar" style={{ alignItems: 'start' }}>
                    {/* Form */}
                    <motion.form onSubmit={handleSubmit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <div className="glass" style={{ borderRadius: 20, padding: 32, marginBottom: 20 }}>
                            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Booking Details</h2>

                            <div className="r-grid-2">
                                <div className="form-group">
                                    <label className="form-label">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Calendar size={14} /> Date *</div>
                                    </label>
                                    <input type="date" required className="input-field" value={form.date} onChange={set('date')} min={new Date().toISOString().split('T')[0]} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Clock size={14} /> Time *</div>
                                    </label>
                                    <input type="time" required className="input-field" value={form.time} onChange={set('time')} />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Duration (hours) — {form.duration} hr{form.duration > 1 ? 's' : ''}</label>
                                <input type="range" min={1} max={8} step={1} value={form.duration} onChange={set('duration')} style={{ width: '100%', accentColor: '#3b82f6' }} />
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#475569', marginTop: 4 }}>
                                    <span>1 hr</span><span>4 hrs</span><span>8 hrs</span>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} /> Service Location *</div>
                                </label>
                                <input type="text" required className="input-field" placeholder="Enter your full address" value={form.location} onChange={set('location')} />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Booking Type</label>
                                <div style={{ display: 'flex', gap: 12 }}>
                                    {[['immediate', 'Immediate'], ['scheduled', 'Scheduled']].map(([val, label]) => (
                                        <button key={val} type="button" onClick={() => setForm(f => ({ ...f, booking_type: val }))} style={{
                                            flex: 1, padding: '12px', borderRadius: 10, border: `1px solid ${form.booking_type === val ? '#3b82f6' : 'rgba(255,255,255,0.1)'}`,
                                            background: form.booking_type === val ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.04)',
                                            color: form.booking_type === val ? '#60a5fa' : '#94a3b8', cursor: 'pointer', fontWeight: 600, fontSize: 14, transition: 'all 0.2s',
                                        }}>{label}</button>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FileText size={14} /> Special Instructions (optional)</div>
                                </label>
                                <textarea className="input-field" rows={3} placeholder="Any specific instructions for the worker..." value={form.notes} onChange={set('notes')} style={{ resize: 'vertical' }} />
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div className="glass" style={{ borderRadius: 20, padding: 32, marginBottom: 20 }}>
                            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
                                <CreditCard size={20} /> Payment Method
                            </h2>
                            <div className="r-grid-2 payment-grid">
                                {paymentMethods.map(m => (
                                    <button key={m.id} type="button" onClick={() => setForm(f => ({ ...f, payment_method: m.id }))} style={{
                                        padding: '14px', borderRadius: 12, border: `1px solid ${form.payment_method === m.id ? '#3b82f6' : 'rgba(255,255,255,0.08)'}`,
                                        background: form.payment_method === m.id ? 'rgba(59,130,246,0.12)' : 'rgba(255,255,255,0.03)',
                                        color: form.payment_method === m.id ? '#60a5fa' : '#94a3b8', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s',
                                    }}>
                                        <div style={{ fontSize: 24, marginBottom: 6 }}>{m.icon}</div>
                                        <div style={{ fontSize: 13, fontWeight: 600 }}>{m.label}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button type="submit" className="btn-primary" disabled={submitting} style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: 16 }}>
                            {submitting ? <><span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> Confirming...</> : 'Confirm Booking'}
                        </button>
                    </motion.form>

                    {/* Summary sidebar */}
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} style={{ position: 'sticky', top: 90 }} className="booking-sidebar-sticky sidebar-sticky">
                        <div className="glass" style={{ borderRadius: 20, padding: 28 }}>
                            <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Order Summary</h3>

                            {worker && (
                                <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 24, padding: 16, background: 'rgba(255,255,255,0.04)', borderRadius: 12 }}>
                                    <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, #3b82f6, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 18, fontWeight: 700 }}>
                                        {(worker.name || 'W')[0]}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: 15 }}>{worker.name}</div>
                                        <div style={{ color: '#60a5fa', fontSize: 13 }}>{worker.service_category}</div>
                                    </div>
                                </div>
                            )}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                {[
                                    ['Duration', `${form.duration} hour${form.duration > 1 ? 's' : ''}`],
                                    ['Rate', worker ? `₹${worker.hourly_rate}/hr` : '—'],
                                    ['Subtotal', `₹${totalPrice}`],
                                    ['Platform (20%)', `-₹${commission}`],
                                ].map(([k, v]) => (
                                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                                        <span style={{ color: '#64748b' }}>{k}</span>
                                        <span style={{ fontWeight: 500 }}>{v}</span>
                                    </div>
                                ))}
                                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 14, display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ fontWeight: 700, fontSize: 16 }}>Total</span>
                                    <span style={{ fontWeight: 800, fontSize: 20, color: '#fbbf24' }}>₹{totalPrice}</span>
                                </div>
                            </div>

                            <div style={{ marginTop: 20, padding: '12px 14px', background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)', borderRadius: 10, fontSize: 13, color: '#4ade80' }}>
                                ✓ Worker earns ₹{workerEarnings} after commission
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}

export default function BookingPage() {
    return (
        <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', padding: 120 }}><span className="spinner" /></div>}>
            <BookingContent />
        </Suspense>
    );
}
