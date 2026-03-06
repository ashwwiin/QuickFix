'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Briefcase, CalendarCheck, DollarSign, Settings, Menu, X, Zap } from 'lucide-react';

const links = [
    { href: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { href: '/admin/users', label: 'Users', icon: <Users size={18} /> },
    { href: '/admin/workers', label: 'Workers', icon: <Briefcase size={18} /> },
    { href: '/admin/bookings', label: 'Bookings', icon: <CalendarCheck size={18} /> },
    { href: '/admin/payments', label: 'Payments', icon: <DollarSign size={18} /> },
    { href: '/admin/services', label: 'Services', icon: <Settings size={18} /> },
];

const SIDEBAR_W = 260;

export function AdminSidebar({ adminName }) {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const handleOpen = () => setOpen(true);
        if (typeof window !== 'undefined') {
            window.addEventListener('open-admin-sidebar', handleOpen);
            return () => window.removeEventListener('open-admin-sidebar', handleOpen);
        }
    }, []);

    const SidebarContent = () => (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ padding: '0 24px 32px', marginBottom: 20 }}>
                {/* Logo */}
                <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 40 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(59,130,246,0.3)' }}>
                        <Zap size={18} color="white" fill="white" />
                    </div>
                    <span style={{ fontSize: 20, fontWeight: 900, color: '#0f172a', letterSpacing: '-0.5px' }}>
                        Quick<span style={{ background: 'linear-gradient(90deg, #3b82f6, #7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Fix</span>
                    </span>
                </Link>

                <div style={{ padding: '20px', background: '#f8fafc', borderRadius: 20, border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 6 }}>Root Admin</div>
                    <div style={{ fontSize: 15, color: '#0f172a', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#16a34a', boxShadow: '0 0 0 4px rgba(22,163,74,0.1)' }}></div>
                        {adminName || 'Admin User'}
                    </div>
                </div>
            </div>

            <nav style={{ padding: '0 16px', flex: 1 }}>
                {links.map(link => {
                    const isActive = pathname === link.href;
                    return (
                        <Link key={link.href} href={link.href} onClick={() => setOpen(false)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px',
                                textDecoration: 'none',
                                color: isActive ? '#3b82f6' : '#64748b',
                                fontSize: 15, fontWeight: isActive ? 700 : 600,
                                background: isActive ? '#f0f7ff' : 'transparent',
                                borderRadius: 16,
                                marginBottom: 8,
                                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                            }}>
                            <span style={{ transition: 'transform 0.2s', transform: isActive ? 'scale(1.1)' : 'scale(1)' }}>{link.icon}</span>
                            {link.label}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="admin-sidebar-desktop" style={{
                width: SIDEBAR_W, background: '#ffffff',
                borderRight: '1px solid #e2e8f0',
                padding: '80px 0 40px', position: 'fixed', top: 0, bottom: 0, left: 0,
                overflowY: 'auto', zIndex: 100,
            }}>
                <SidebarContent />
            </aside>

            {/* Mobile Overlay */}
            {open && (
                <div onClick={() => setOpen(false)}
                    style={{
                        position: 'fixed', inset: 0, zIndex: 2000,
                        background: 'rgba(15, 23, 42, 0.3)', backdropFilter: 'blur(8px)',
                    }} />
            )}

            {/* Mobile Drawer */}
            <aside
                style={{
                    position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 2001,
                    width: SIDEBAR_W, background: '#ffffff',
                    padding: '32px 0', overflowY: 'auto',
                    transform: open ? 'translateX(0)' : 'translateX(-100%)',
                    transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: '20px 0 60px rgba(0,0,0,0.05)',
                }}
                className="admin-mob-sidebar"
            >
                <button onClick={() => setOpen(false)}
                    style={{
                        position: 'absolute', top: 20, right: 20,
                        background: '#f1f5f9', border: 'none',
                        borderRadius: 12, width: 36, height: 36,
                        cursor: 'pointer', color: '#64748b',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                    <X size={18} />
                </button>
                <SidebarContent />
            </aside>

            <style>{`
                @media (min-width: 769px) {
                    .admin-sidebar-desktop { display: block !important; }
                    .admin-mob-btn { display: none !important; }
                    .admin-mob-sidebar { display: none !important; }
                }
                @media (max-width: 768px) {
                    .admin-sidebar-desktop { display: none !important; }
                    .admin-mob-btn { display: flex !important; }
                    .admin-mob-sidebar { display: block !important; }
                }
            `}</style>
        </>
    );
}
