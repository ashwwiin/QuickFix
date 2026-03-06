'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { User, Phone, MapPin, Briefcase, DollarSign, FileText, Zap, ArrowLeft } from 'lucide-react';

const serviceCategories = ['Electrician', 'Plumber', 'Home Cleaner', 'Cook', 'Driver', 'Babysitter', 'Elder Care', 'Gardener'];

export default function WorkerRegisterPage() {
    const { signUp, user, profile } = useAuth();
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        name: '', email: '', phone: '', password: '',
        service_category: '', experience: '', hourly_rate: '',
        bio: '', location: '', service_radius: 10,
    });

    const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }));

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const authData = await signUp(form.email, form.password, form.name, form.phone, 'worker');
            if (authData?.user) {
                // Use server API route to bypass RLS for workers table insert and securely lookup service_id
                const res = await fetch('/api/worker/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        user_id: authData.user.id,
                        service_category: form.service_category,
                        experience: form.experience,
                        hourly_rate: form.hourly_rate,
                        bio: form.bio,
                        location: form.location,
                        service_radius: form.service_radius,
                    }),
                });
                const responseData = await res.json();
                if (!res.ok) throw new Error(responseData.error || 'Registration failed');
            }
            toast.success('Application submitted! We\'ll verify your profile within 24 hours.');
            router.push('/login');
        } catch (err) {
            toast.error(err.message || 'Registration failed');
        } finally { setLoading(false); }
    };

    const steps = [
        { num: 1, label: 'Personal Info' },
        { num: 2, label: 'Service Details' },
        { num: 3, label: 'Review & Submit' },
    ];

    return (
        <div style={{ padding: '60px 0 80px', position: 'relative', overflow: 'hidden' }}>
            <div className="orb" style={{ width: 400, height: 400, background: '#d97706', top: '-100px', right: '-100px' }} />

            <div className="container" style={{ maxWidth: 640 }}>
                <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#64748b', textDecoration: 'none', fontSize: 14, marginBottom: 32 }}>
                    <ArrowLeft size={16} /> Back to home
                </Link>

                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: 40 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 16 }}>
                            <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 25px rgba(245,158,11,0.35)' }}>
                                <Zap size={22} color="white" fill="white" />
                            </div>
                        </div>
                        <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>Join as a <span style={{ background: 'linear-gradient(135deg, #f59e0b, #fb923c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Worker</span></h1>
                        <p style={{ color: '#64748b', fontSize: 15 }}>Start earning on your own terms. Set your schedule and rates.</p>
                    </div>

                    {/* Step indicators */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 0, marginBottom: 36 }}>
                        {steps.map((s, i) => (
                            <div key={s.num} style={{ display: 'flex', alignItems: 'center' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                                    <div style={{ width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, background: step >= s.num ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255,255,255,0.06)', color: step >= s.num ? '#0a1128' : '#475569', border: `2px solid ${step >= s.num ? 'transparent' : 'rgba(255,255,255,0.1)'}`, transition: 'all 0.3s' }}>
                                        {step > s.num ? '✓' : s.num}
                                    </div>
                                    <span style={{ fontSize: 11, color: step >= s.num ? '#fbbf24' : '#475569', fontWeight: step >= s.num ? 600 : 400, whiteSpace: 'nowrap' }}>{s.label}</span>
                                </div>
                                {i < steps.length - 1 && <div style={{ width: 80, height: 2, background: step > s.num ? '#f59e0b' : 'rgba(255,255,255,0.08)', margin: '0 8px', marginBottom: 22, transition: 'all 0.3s' }} />}
                            </div>
                        ))}
                    </div>

                    <form onSubmit={handleRegister}>
                        {/* Step 1 */}
                        {step === 1 && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass" style={{ borderRadius: 20, padding: 32 }}>
                                <h2 style={{ fontWeight: 700, fontSize: 18, marginBottom: 24 }}>Personal Information</h2>
                                {[
                                    { id: 'name', label: 'Full Name', type: 'text', placeholder: 'Your full name', icon: <User size={15} />, required: true },
                                    { id: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com', icon: <FileText size={15} />, required: true },
                                    { id: 'phone', label: 'Phone', type: 'tel', placeholder: '+91 98765 43210', icon: <Phone size={15} />, required: true },
                                    { id: 'location', label: 'City / Area', type: 'text', placeholder: 'e.g. Mumbai, Maharashtra', icon: <MapPin size={15} />, required: true },
                                ].map(f => (
                                    <div key={f.id} className="form-group">
                                        <label className="form-label">{f.label}</label>
                                        <div style={{ position: 'relative' }}>
                                            <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#475569' }}>{f.icon}</span>
                                            <input type={f.type} required={f.required} className="input-field" style={{ paddingLeft: 42 }} placeholder={f.placeholder} value={form[f.id]} onChange={set(f.id)} />
                                        </div>
                                    </div>
                                ))}
                                <div className="form-group">
                                    <label className="form-label">Password</label>
                                    <input type="password" required className="input-field" placeholder="Minimum 8 characters" value={form.password} onChange={set('password')} minLength={8} />
                                </div>
                                <button type="button" onClick={() => { if (!form.name || !form.email || !form.phone || !form.location || !form.password) return toast.error('Fill all fields'); setStep(2); }} className="btn-amber" style={{ width: '100%', justifyContent: 'center' }}>
                                    Next →
                                </button>
                            </motion.div>
                        )}

                        {/* Step 2 */}
                        {step === 2 && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass" style={{ borderRadius: 20, padding: 32 }}>
                                <h2 style={{ fontWeight: 700, fontSize: 18, marginBottom: 24 }}>Service Details</h2>
                                <div className="form-group">
                                    <label className="form-label">Service Category *</label>
                                    <select required className="input-field" value={form.service_category} onChange={set('service_category')}>
                                        <option value="">Choose your service</option>
                                        {serviceCategories.map(s => <option key={s}>{s}</option>)}
                                    </select>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                                    <div className="form-group">
                                        <label className="form-label"><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Briefcase size={14} /> Experience (years)</div></label>
                                        <input type="number" required className="input-field" placeholder="e.g. 5" min={0} max={50} value={form.experience} onChange={set('experience')} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label"><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><DollarSign size={14} /> Hourly Rate (₹)</div></label>
                                        <input type="number" required className="input-field" placeholder="e.g. 350" min={50} value={form.hourly_rate} onChange={set('hourly_rate')} />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Service Radius — {form.service_radius} km</label>
                                    <input type="range" min={1} max={50} step={1} value={form.service_radius} onChange={set('service_radius')} style={{ width: '100%', accentColor: '#f59e0b' }} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">About Yourself</label>
                                    <textarea required className="input-field" rows={4} placeholder="Describe your skills, experience, and what makes you stand out..." value={form.bio} onChange={set('bio')} style={{ resize: 'vertical' }} />
                                </div>
                                <div style={{ display: 'flex', gap: 12 }}>
                                    <button type="button" onClick={() => setStep(1)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>← Back</button>
                                    <button type="button" onClick={() => { if (!form.service_category || !form.experience || !form.hourly_rate) return toast.error('Fill all fields'); setStep(3); }} className="btn-amber" style={{ flex: 2, justifyContent: 'center' }}>
                                        Review →
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {/* Step 3 */}
                        {step === 3 && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass" style={{ borderRadius: 20, padding: 32 }}>
                                <h2 style={{ fontWeight: 700, fontSize: 18, marginBottom: 24 }}>Review & Submit</h2>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
                                    {[
                                        ['Name', form.name], ['Email', form.email], ['Phone', form.phone],
                                        ['Location', form.location], ['Service', form.service_category],
                                        ['Experience', `${form.experience} years`], ['Rate', `₹${form.hourly_rate}/hr`],
                                    ].map(([k, v]) => (
                                        <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <span style={{ color: '#64748b', fontSize: 14 }}>{k}</span>
                                            <span style={{ fontWeight: 600, fontSize: 14 }}>{v}</span>
                                        </div>
                                    ))}
                                </div>
                                <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 12, padding: 16, marginBottom: 24, fontSize: 13, color: '#fbbf24', lineHeight: 1.7 }}>
                                    ⏱️ Your profile will be reviewed within 24 hours. You'll receive an email once approved and can start accepting jobs.
                                </div>
                                <div style={{ display: 'flex', gap: 12 }}>
                                    <button type="button" onClick={() => setStep(2)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>← Back</button>
                                    <button type="submit" disabled={loading} className="btn-amber" style={{ flex: 2, justifyContent: 'center' }}>
                                        {loading ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2, borderTopColor: '#0a1128' }} /> Submitting...</> : 'Submit Application ✓'}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </form>
                </motion.div>
            </div>
        </div>
    );
}
