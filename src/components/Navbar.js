'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { Zap, Menu, X, ChevronDown, LogOut, User, Settings, LayoutDashboard, ArrowRight } from 'lucide-react';

export default function Navbar() {
    const { user, profile, signOut } = useAuth();
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => { setMenuOpen(false); setDropdownOpen(false); }, [pathname]);

    useEffect(() => {
        const h = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false); };
        document.addEventListener('mousedown', h);
        return () => document.removeEventListener('mousedown', h);
    }, []);

    const navLinks = [
        { href: '/services', label: 'Services' },
        { href: '/workers', label: 'Find Workers' },
        { href: '/bookings', label: 'My Bookings', authRequired: true, role: 'customer' },
        { href: '/worker/dashboard', label: 'Dashboard', authRequired: true, role: 'worker' },
        { href: '/admin', label: 'Admin', authRequired: true, role: 'admin' },
    ].filter(link => {
        if (!link.authRequired) return true;
        if (!user || !profile) return false;
        return link.role === profile.role;
    });

    const getDashLink = () => {
        if (!profile) return null;
        if (profile.role === 'admin') return { href: '/admin', label: 'Admin Panel', icon: <Settings size={15} /> };
        if (profile.role === 'worker') return { href: '/worker/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={15} /> };
        return { href: '/bookings', label: 'My Bookings', icon: <LayoutDashboard size={15} /> };
    };

    const dashLink = getDashLink();

    return (
        <>
            <div className="nav-container"
                style={{
                    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
                    display: 'flex', justifyContent: 'center',
                    padding: scrolled ? 'var(--nav-pad-scrolled)' : 'var(--nav-pad-top)',
                    transition: 'padding 0.4s cubic-bezier(0.4,0,0.2,1)',
                    pointerEvents: 'none',
                }}>
                {/* Animated gradient ring wrapper */}
                <div style={{
                    width: '100%', maxWidth: 880,
                    borderRadius: 100,
                    pointerEvents: 'auto',
                }}>
                    <nav style={{
                        display: 'flex', alignItems: 'center', gap: 4,
                        background: scrolled ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.65)',
                        border: scrolled ? '1px solid rgba(0, 0, 0, 0.08)' : '1px solid rgba(0, 0, 0, 0.1)',
                        backdropFilter: 'blur(32px)',
                        WebkitBackdropFilter: 'blur(32px)',
                        borderRadius: 100,
                        padding: '6px 8px 6px 18px',
                        boxShadow: scrolled ? '0 4px 24px rgba(0, 0, 0, 0.04)' : 'none',
                        transition: 'all 0.3s ease',
                    }}>
                        {/* Admin Sidebar Toggle - Only on Mobile Admin */}
                        {pathname.startsWith('/admin') && (
                            <button
                                className="admin-nav-toggle"
                                onClick={() => window.dispatchEvent(new CustomEvent('open-admin-sidebar'))}
                                style={{
                                    display: 'none', alignItems: 'center', justifyContent: 'center',
                                    width: 32, height: 32, borderRadius: 8,
                                    background: 'rgba(0,0,0,0.04)', border: 'none',
                                    cursor: 'pointer', marginRight: 12, color: '#334155'
                                }}
                            >
                                <Menu size={18} />
                            </button>
                        )}

                        {/* Logo */}
                        <Link href="/"
                            className="nav-logo"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 9,
                                textDecoration: 'none',
                                marginRight: 10,
                                flexShrink: 0
                            }}
                        >                            <div style={{
                            width: 32, height: 32, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 0 0 3px rgba(59,130,246,0.1), 0 4px 10px rgba(59,130,246,0.3)',
                        }}>
                                <Zap size={16} color="white" fill="white" />
                            </div>
                            <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: '-0.5px', color: '#0f172a' }}>
                                Quick<span style={{
                                    background: 'linear-gradient(90deg, #3b82f6, #7c3aed)',
                                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                                }}>Fix</span>
                            </span>
                        </Link>

                        {/* Divider */}
                        <div style={{ width: 1, height: 18, background: 'rgba(0,0,0,0.1)', flexShrink: 0 }} className="desk-links" />

                        {/* Nav links */}
                        <div className="desk-links" style={{ display: 'flex', alignItems: 'center', gap: 1, marginLeft: 4, flex: 1 }}>
                            {navLinks.map(link => {
                                const isActive = pathname === link.href || pathname.startsWith(link.href + '/');
                                return (
                                    <Link key={link.href} href={link.href} style={{
                                        textDecoration: 'none',
                                        color: isActive ? '#0f172a' : '#475569',
                                        fontWeight: isActive ? 600 : 500,
                                        fontSize: 13.5,
                                        padding: '6px 13px',
                                        borderRadius: 100,
                                        background: isActive ? 'rgba(0,0,0,0.04)' : 'transparent',
                                        transition: 'all 0.2s',
                                        whiteSpace: 'nowrap',
                                        position: 'relative',
                                    }}
                                        onMouseEnter={e => { if (!isActive) { e.currentTarget.style.color = '#0f172a'; e.currentTarget.style.background = 'rgba(0,0,0,0.02)'; } }}
                                        onMouseLeave={e => { if (!isActive) { e.currentTarget.style.color = '#475569'; e.currentTarget.style.background = 'transparent'; } }}
                                    >{link.label}</Link>
                                );
                            })}
                        </div>

                        {/* Spacer for desktop links - always visible so it pushes right content */}
                        <div style={{ flex: 1 }} />

                        {/* Right side */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {user ? (
                                <div ref={dropdownRef} style={{
                                    position: 'relative',
                                }}>
                                    <button onClick={() => setDropdownOpen(!dropdownOpen)}
                                        style={{
                                            display: 'flex', alignItems: 'center', gap: 8,
                                            background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(124,58,237,0.12))',
                                            border: '1px solid rgba(99,102,241,0.25)',
                                            borderRadius: 100, padding: '7px 13px 7px 8px',
                                            cursor: 'pointer', color: 'white',
                                            fontSize: 13.5, fontWeight: 600,
                                            transition: 'all 0.2s',
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.background = 'linear-gradient(135deg, rgba(59,130,246,0.25), rgba(124,58,237,0.2))'; e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(124,58,237,0.12))'; e.currentTarget.style.borderColor = 'rgba(99,102,241,0.25)'; }}
                                    >
                                        <div style={{
                                            width: 26, height: 26, borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #3b82f6, #7c3aed)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: 11, fontWeight: 800, color: 'white',
                                            boxShadow: '0 2px 8px rgba(124,58,237,0.5)',
                                        }}>
                                            {profile?.name?.[0]?.toUpperCase() || 'U'}
                                        </div>
                                        <span className="mob-hide" style={{ maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {profile?.name?.split(' ')[0] || 'You'}
                                        </span>
                                        <ChevronDown size={12} style={{ opacity: 0.6, transition: 'transform 0.2s', transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
                                    </button>

                                    <AnimatePresence>
                                        {dropdownOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10, scale: 0.94 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: -10, scale: 0.94 }}
                                                transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
                                                style={{
                                                    position: 'absolute', top: 'calc(100% + 12px)', right: 0,
                                                    background: 'rgba(255,255,255,0.98)', backdropFilter: 'blur(20px)',
                                                    border: '1px solid rgba(0,0,0,0.06)',
                                                    borderRadius: 16, padding: '6px',
                                                    minWidth: 200, boxShadow: '0 24px 48px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.02)',
                                                }}
                                            >
                                                {/* User info */}
                                                <div style={{ padding: '10px 12px 12px', borderBottom: '1px solid rgba(0,0,0,0.06)', marginBottom: 4 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#3b82f6,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, color: 'white', boxShadow: '0 4px 12px rgba(124,58,237,0.2)' }}>
                                                            {profile?.name?.[0]?.toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div style={{ fontSize: 13, color: '#0f172a', fontWeight: 600 }}>{profile?.name}</div>
                                                            <div style={{ fontSize: 11, color: '#3b82f6', marginTop: 2, textTransform: 'capitalize', fontWeight: 500 }}>{profile?.role}</div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {[
                                                    dashLink && { href: dashLink.href, label: dashLink.label, icon: dashLink.icon },
                                                    { href: '/profile', label: 'Profile', icon: <User size={14} /> },
                                                ].filter(Boolean).map(item => (
                                                    <Link key={item.href} href={item.href} onClick={() => setDropdownOpen(false)}
                                                        style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 12px', color: '#475569', textDecoration: 'none', borderRadius: 10, transition: 'all 0.15s', fontSize: 13, fontWeight: 500 }}
                                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.03)'; e.currentTarget.style.color = '#0f172a'; }}
                                                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#475569'; }}>
                                                        <span style={{ color: '#3b82f6' }}>{item.icon}</span>{item.label}
                                                    </Link>
                                                ))}

                                                <div style={{ height: 1, background: 'rgba(0,0,0,0.06)', margin: '4px 6px' }} />
                                                <button onClick={() => { signOut(); setDropdownOpen(false); }}
                                                    style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 12px', color: '#ef4444', background: 'none', border: 'none', width: '100%', textAlign: 'left', borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 500, transition: 'all 0.15s' }}
                                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; }}
                                                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                                                    <LogOut size={14} /> Sign Out
                                                </button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ) : (
                                <>
                                    <Link href="/login" className="desk-links" style={{
                                        textDecoration: 'none', padding: '7px 15px', fontSize: 13.5, fontWeight: 600,
                                        color: '#334155', borderRadius: 100,
                                        border: '1px solid rgba(0,0,0,0.1)',
                                        transition: 'all 0.2s', whiteSpace: 'nowrap',
                                    }}
                                        onMouseEnter={e => { e.currentTarget.style.color = '#0f172a'; e.currentTarget.style.borderColor = 'rgba(0,0,0,0.2)'; e.currentTarget.style.background = 'rgba(0,0,0,0.03)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.color = '#334155'; e.currentTarget.style.borderColor = 'rgba(0,0,0,0.1)'; e.currentTarget.style.background = 'transparent'; }}
                                    >Sign In</Link>

                                    <Link href="/register" className="mob-hide-tiny" style={{
                                        textDecoration: 'none', padding: '8px 18px', fontSize: 13.5, fontWeight: 700,
                                        background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 50%, #8b5cf6 100%)',
                                        color: 'white', borderRadius: 100, whiteSpace: 'nowrap',
                                        display: 'flex', alignItems: 'center', gap: 6,
                                        boxShadow: '0 4px 16px rgba(99,102,241,0.4), inset 0 1px 0 rgba(255,255,255,0.15)',
                                        transition: 'all 0.25s',
                                        backgroundSize: '200% 100%', backgroundPosition: '0% 50%',
                                    }}
                                        onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.04) translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(99,102,241,0.5), inset 0 1px 0 rgba(255,255,255,0.15)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1) translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(99,102,241,0.4), inset 0 1px 0 rgba(255,255,255,0.15)'; }}
                                    >
                                        Get Started <ArrowRight size={13} />
                                    </Link>
                                </>
                            )}

                            {/* Hamburger - Hidden on Admin pages because admin has its own sidebar toggle */}
                            {!pathname.startsWith('/admin') && (
                                <button onClick={() => setMenuOpen(!menuOpen)} className="mob-menu-btn"
                                    style={{
                                        width: 36, height: 36, borderRadius: 10,
                                        background: 'rgba(0,0,0,0.03)',
                                        border: '1px solid rgba(0,0,0,0.06)',
                                        display: 'none', alignItems: 'center', justifyContent: 'center',
                                        cursor: 'pointer', color: '#334155', flexShrink: 0,
                                        transition: 'all 0.2s',
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.06)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.03)'; }}
                                >
                                    <AnimatePresence mode="wait">
                                        <motion.span key={menuOpen ? 'x' : 'm'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                                            {menuOpen ? <X size={17} /> : <Menu size={17} />}
                                        </motion.span>
                                    </AnimatePresence>
                                </button>
                            )}
                        </div>
                    </nav>
                </div>
            </div >

            {/* Mobile menu */}
            < AnimatePresence >
                {menuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.97 }}
                        transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
                        style={{
                            position: 'fixed', top: 76, left: 12, right: 12, zIndex: 999,
                            background: 'rgba(255,255,255,0.98)', backdropFilter: 'blur(24px)',
                            border: '1px solid rgba(0,0,0,0.06)',
                            borderRadius: 20, padding: '8px 8px 12px',
                            boxShadow: '0 24px 50px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.03)',
                        }}
                    >
                        {navLinks.map((link, i) => (
                            <motion.div key={link.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                                <Link href={link.href} onClick={() => setMenuOpen(false)}
                                    style={{
                                        display: 'block', padding: '11px 16px', borderRadius: 12,
                                        color: pathname === link.href ? '#3b82f6' : '#475569',
                                        textDecoration: 'none', fontWeight: 600, fontSize: 14.5,
                                        background: pathname === link.href ? 'rgba(59,130,246,0.08)' : 'transparent',
                                        transition: 'all 0.2s',
                                    }}>
                                    {link.label}
                                </Link>
                            </motion.div>
                        ))}
                        <div style={{ height: 1, background: 'rgba(0,0,0,0.06)', margin: '8px 8px' }} />
                        {!user ? (
                            <div style={{ display: 'flex', gap: 8, padding: '4px 0 0' }}>
                                <Link href="/login" onClick={() => setMenuOpen(false)} style={{ flex: 1, textAlign: 'center', padding: '11px', borderRadius: 12, border: '1px solid rgba(0,0,0,0.1)', color: '#334155', textDecoration: 'none', fontSize: 14, fontWeight: 600, background: 'rgba(0,0,0,0.02)' }}>Sign In</Link>
                                <Link href="/register" onClick={() => setMenuOpen(false)} style={{ flex: 1, textAlign: 'center', padding: '11px', borderRadius: 12, background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: '#fff', textDecoration: 'none', fontSize: 14, fontWeight: 700, boxShadow: '0 4px 14px rgba(99,102,241,0.3)' }}>Get Started</Link>
                            </div>
                        ) : (
                            <button onClick={() => { signOut(); setMenuOpen(false); }}
                                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '11px 16px', borderRadius: 12, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)', color: '#ef4444', cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
                                <LogOut size={15} /> Sign Out
                            </button>
                        )}
                    </motion.div>
                )
                }
            </AnimatePresence >

            <style>{`
                :root {
                    --nav-pad-scrolled: 10px 24px;
                    --nav-pad-top: 18px 24px;
                }
                @media (max-width: 768px) {
                    .desk-links { display: none !important; }
                    .mob-menu-btn { display: flex !important; }
                    .mob-hide { display: none !important; }
                    .admin-nav-toggle { display: flex !important; }
                    :root {
                        --nav-pad-scrolled: 10px 16px;
                        --nav-pad-top: 14px 16px;
                    }
                }
               @media (max-width: 430px) {
                    .mob-hide-tiny { display: none !important; }
                }
                @media (min-width: 769px) {
                    .mob-menu-btn { display: none !important; }
                }
            `}</style>
        </>
    );
}
