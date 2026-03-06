'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { Zap, Mail, Lock, User, Phone, Eye, EyeOff } from 'lucide-react';

export default function RegisterPage() {
    const { signUp } = useAuth();
    const router = useRouter();
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);

    const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password !== form.confirm) return toast.error('Passwords do not match');
        if (form.password.length < 8) return toast.error('Password must be at least 8 characters');
        setLoading(true);
        try {
            await signUp(form.email, form.password, form.name, form.phone, 'customer');
            toast.success('Account created! You can now sign in.');
            router.push('/login');
        } catch (err) {
            const msg = err.message || '';
            if (msg.toLowerCase().includes('rate limit') || msg.toLowerCase().includes('email rate')) {
                toast.error('Email limit reached. Go to Supabase → Auth → Settings → turn off "Enable email confirmations" for dev mode.', { duration: 8000 });
            } else if (msg.toLowerCase().includes('already registered') || msg.toLowerCase().includes('already exists')) {
                toast.error('This email is already registered. Try signing in instead.');
            } else {
                toast.error(msg || 'Registration failed. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const fields = [
        { id: 'name', label: 'Full Name', type: 'text', placeholder: 'John Doe', icon: <User size={16} /> },
        { id: 'email', label: 'Email address', type: 'email', placeholder: 'you@example.com', icon: <Mail size={16} /> },
        { id: 'phone', label: 'Phone number', type: 'tel', placeholder: '+91 99999 99999', icon: <Phone size={16} /> },
    ];

    return (
        <div className="auth-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px', position: 'relative', overflow: 'hidden' }}>
            <div className="orb" style={{ width: 350, height: 350, background: '#3b82f6', top: '-80px', right: '-80px' }} />
            <div className="orb" style={{ width: 250, height: 250, background: '#7c3aed', bottom: '-40px', left: '-40px' }} />

            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} style={{ width: '100%', maxWidth: 460 }}>
                <div className="glass auth-card" style={{ padding: '44px 40px', borderRadius: 20 }}>
                    <div style={{ textAlign: 'center', marginBottom: 32 }}>
                        <div style={{ width: 50, height: 50, borderRadius: 14, background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', boxShadow: '0 8px 25px rgba(59,130,246,0.4)' }}>
                            <Zap size={24} color="white" fill="white" />
                        </div>
                        <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>Create Account</h1>
                        <p style={{ color: '#64748b', fontSize: 14 }}>Join QuickFix as a customer</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {fields.map(f => (
                            <div key={f.id} className="form-group">
                                <label className="form-label">{f.label}</label>
                                <div style={{ position: 'relative' }}>
                                    <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#475569' }}>{f.icon}</span>
                                    <input type={f.type} required className="input-field" style={{ paddingLeft: 42 }} placeholder={f.placeholder} value={form[f.id]} onChange={set(f.id)} />
                                </div>
                            </div>
                        ))}

                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={16} color="#475569" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                                <input type={showPass ? 'text' : 'password'} required className="input-field" style={{ paddingLeft: 42, paddingRight: 42 }} placeholder="Min 8 characters" value={form.password} onChange={set('password')} />
                                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#475569' }}>
                                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Confirm Password</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={16} color="#475569" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                                <input type="password" required className="input-field" style={{ paddingLeft: 42 }} placeholder="Repeat password" value={form.confirm} onChange={set('confirm')} />
                            </div>
                        </div>

                        <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 8 }}>
                            {loading ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Creating...</> : 'Create Account'}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center', marginTop: 24, color: '#64748b', fontSize: 14 }}>
                        Already have an account?{' '}
                        <Link href="/login" style={{ color: '#60a5fa', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
                    </p>
                    <p style={{ textAlign: 'center', marginTop: 10, color: '#64748b', fontSize: 14 }}>
                        Want to offer services?{' '}
                        <Link href="/worker/register" style={{ color: '#fbbf24', fontWeight: 600, textDecoration: 'none' }}>Join as a Worker →</Link>
                    </p>
                </div>
            </motion.div>
            <style>{`
                @media (max-width: 480px) {
                    .auth-card { padding: 28px 20px !important; border-radius: 16px !important; }
                    .auth-page { padding-top: 24px !important; align-items: flex-start !important; padding-bottom: 40px !important; }
                }
            `}</style>
        </div>
    );
}
