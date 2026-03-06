'use client';

import Link from 'next/link';
import { Zap, Github, Twitter, Instagram, Mail } from 'lucide-react';

const services = ['Electrician', 'Plumber', 'Home Cleaner', 'Cook', 'Driver', 'Babysitter', 'Elder Care', 'Gardener'];

export default function Footer() {
    return (
        <footer style={{
            background: 'linear-gradient(180deg, transparent, rgba(241,245,249,0.8))',
            borderTop: '1px solid rgba(0,0,0,0.06)',
            padding: '60px 0 30px',
            marginTop: 80,
        }}>
            <div className="container">
                <div className="footer-grid" style={{ marginBottom: 48 }}>
                    {/* Brand */}
                    <div>
                        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 16 }}>
                            <div style={{
                                width: 36, height: 36, borderRadius: 9,
                                background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                                <Zap size={18} color="white" fill="white" />
                            </div>
                            <span style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>Quick<span className="gradient-text">Fix</span></span>
                        </Link>
                        <p style={{ color: '#475569', fontSize: 14, lineHeight: 1.7, maxWidth: '100%' }}>
                            On-demand household services connecting you with trusted, verified professionals — anytime, anywhere.
                        </p>
                        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                            {[<Github key="gh" size={18} />, <Twitter key="tw" size={18} />, <Instagram key="ig" size={18} />, <Mail key="ml" size={18} />].map((icon, i) => (
                                <a key={i} href="#" style={{
                                    width: 36, height: 36, borderRadius: 8,
                                    background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.08)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569',
                                    transition: 'all 0.2s',
                                }}
                                    onMouseEnter={e => { e.currentTarget.style.color = '#3b82f6'; e.currentTarget.style.borderColor = 'rgba(59,130,246,0.3)'; e.currentTarget.style.background = 'rgba(59,130,246,0.05)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.color = '#475569'; e.currentTarget.style.borderColor = 'rgba(0,0,0,0.08)'; e.currentTarget.style.background = 'rgba(0,0,0,0.03)'; }}
                                >{icon}</a>
                            ))}
                        </div>
                    </div>

                    {/* Services */}
                    <div>
                        <h4 style={{ fontWeight: 600, marginBottom: 16, fontSize: 15, color: '#0f172a' }}>Services</h4>
                        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {services.slice(0, 5).map(s => (
                                <li key={s}>
                                    <Link href={`/workers?service=${s}`} style={{ color: '#475569', textDecoration: 'none', fontSize: 14, transition: 'color 0.2s', fontWeight: 500 }}
                                        onMouseEnter={e => e.target.style.color = '#3b82f6'}
                                        onMouseLeave={e => e.target.style.color = '#475569'}
                                    >{s}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h4 style={{ fontWeight: 600, marginBottom: 16, fontSize: 15, color: '#0f172a' }}>Company</h4>
                        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {[['About', '#'], ['How it works', '#'], ['For Workers', '/worker/register'], ['Contact', '#']].map(([label, href]) => (
                                <li key={label}>
                                    <Link href={href} style={{ color: '#475569', textDecoration: 'none', fontSize: 14, transition: 'color 0.2s', fontWeight: 500 }}
                                        onMouseEnter={e => e.target.style.color = '#3b82f6'}
                                        onMouseLeave={e => e.target.style.color = '#475569'}
                                    >{label}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h4 style={{ fontWeight: 600, marginBottom: 16, fontSize: 15, color: '#0f172a' }}>Legal</h4>
                        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(item => (
                                <li key={item}>
                                    <a href="#" style={{ color: '#475569', textDecoration: 'none', fontSize: 14, transition: 'color 0.2s', fontWeight: 500 }}
                                        onMouseEnter={e => e.target.style.color = '#3b82f6'}
                                        onMouseLeave={e => e.target.style.color = '#475569'}
                                    >{item}</a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="footer-bottom" style={{ borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <p style={{ color: '#64748b', fontSize: 13, fontWeight: 500 }}>
                        © {new Date().getFullYear()} QuickFix. All rights reserved.
                    </p>
                    <p style={{ color: '#64748b', fontSize: 13, fontWeight: 500 }}>
                        Platform commission: <span style={{ color: '#3b82f6', fontWeight: 600 }}>20%</span> per booking
                    </p>
                </div>
            </div>

            <style>{`
                .footer-grid {
                    display: grid;
                    grid-template-columns: 2fr 1fr 1fr 1fr;
                    gap: 48px;
                }
                @media (max-width: 1024px) {
                    .footer-grid { grid-template-columns: 1fr 1fr; gap: 40px; }
                    .footer-grid > div:first-child { grid-column: 1 / -1; } /* Brand section full width */
                }
                @media (max-width: 640px) {
                    .footer-grid { grid-template-columns: 1fr; gap: 36px; text-align: center; }
                    .footer-grid > div { grid-column: 1 / -1; display: flex; flex-direction: column; alignItems: center; }
                    
                    /* Center everything in the brand column specifically */
                    .footer-grid > div:first-child a { justify-content: center; }
                    .footer-grid > div:first-child p { margin: 0 auto; text-align: center; }
                    .footer-grid > div:first-child > div:last-child { justify-content: center; margin: 24px auto 0; }
                    
                    /* Center links inside the ul */
                    .footer-grid ul { align-items: center; }
                    
                    /* Center the bottom copyright block too */
                    .footer-bottom { flex-direction: column; text-align: center; justify-content: center; gap: 16px !important; }
                }
            `}</style>
        </footer>
    );
}
