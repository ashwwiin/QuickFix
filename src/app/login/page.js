'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { Zap, Mail, Lock, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
    const { signIn } = useAuth();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const result = await signIn(email, password);
            const role = result?.profile?.role;
            toast.success('Welcome back!');

            // Full page navigation so SSR cookies are sent correctly
            if (role === 'admin') window.location.href = '/admin';
            else if (role === 'worker') window.location.href = '/worker/dashboard';
            else window.location.href = '/';

        } catch (err) {
            toast.error(err.message || 'Login failed');
            setLoading(false); // only reset on error, not on success redirect
        }
    };

    return (
        <div className="auth-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px', position: 'relative', overflow: 'hidden' }}>
            {/* Background orbs */}
            <div className="orb" style={{ width: 400, height: 400, background: '#3b82f6', top: '-100px', left: '-100px' }} />
            <div className="orb" style={{ width: 300, height: 300, background: '#7c3aed', bottom: '-50px', right: '-50px' }} />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                style={{ width: '100%', maxWidth: 440 }}
            >
                <div className="glass auth-card" style={{ padding: '44px 40px', borderRadius: 20 }}>
                    {/* Logo */}
                    <div style={{ textAlign: 'center', marginBottom: 32 }}>
                        <div style={{
                            width: 50, height: 50, borderRadius: 14,
                            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 12px',
                            boxShadow: '0 8px 25px rgba(59,130,246,0.4)',
                        }}>
                            <Zap size={24} color="white" fill="white" />
                        </div>
                        <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>Welcome back</h1>
                        <p style={{ color: '#64748b', fontSize: 14 }}>Sign in to your QuickFix account</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Email address</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={16} color="#475569" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                                <input
                                    type="email" required
                                    className="input-field"
                                    style={{ paddingLeft: 42 }}
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={16} color="#475569" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                                <input
                                    type={showPass ? 'text' : 'password'} required
                                    className="input-field"
                                    style={{ paddingLeft: 42, paddingRight: 42 }}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                />
                                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#475569' }}>
                                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <div style={{ textAlign: 'right', marginBottom: 24, marginTop: -8 }}>
                            <Link href="/forgot-password" style={{ color: '#60a5fa', fontSize: 13, textDecoration: 'none' }}>Forgot password?</Link>
                        </div>

                        <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15 }}>
                            {loading ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Signing in...</> : 'Sign In'}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center', marginTop: 24, color: '#64748b', fontSize: 14 }}>
                        Don&apos;t have an account?{' '}
                        <Link href="/register" style={{ color: '#60a5fa', fontWeight: 600, textDecoration: 'none' }}>Create one</Link>
                    </p>
                    <p style={{ textAlign: 'center', marginTop: 10, color: '#64748b', fontSize: 14 }}>
                        Are you a worker?{' '}
                        <Link href="/worker/register" style={{ color: '#fbbf24', fontWeight: 600, textDecoration: 'none' }}>Register here →</Link>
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
