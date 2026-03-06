'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { ArrowRight } from 'lucide-react';

export default function ServicesPage() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;
        const fetch = async () => {
            try {
                const { data } = await supabase.from('services').select('*');
                if (mounted) {
                    setServices(data || []);
                    setLoading(false);
                }
            } catch (e) {
                if (mounted) setLoading(false);
            }
        };
        fetch();
        return () => { mounted = false; };
    }, []);

    const fallback = [
        { id: '1', service_name: 'Electrician', icon: '⚡', description: 'Fix wiring, fans, switches, and all electrical problems.' },
        { id: '2', service_name: 'Plumber', icon: '🔧', description: 'Repair pipes, taps, drainage, and water systems.' },
        { id: '3', service_name: 'Home Cleaner', icon: '🧹', description: 'Deep cleaning, mopping, and full sanitization.' },
        { id: '4', service_name: 'Cook', icon: '🍳', description: 'Home-cooked meals — breakfast, lunch, and dinner.' },
        { id: '5', service_name: 'Driver', icon: '🚗', description: 'Reliable personal driver for daily commute or trips.' },
        { id: '6', service_name: 'Babysitter', icon: '👶', description: 'Safe, experienced care for infants and toddlers.' },
        { id: '7', service_name: 'Elder Care', icon: '🤝', description: 'Compassionate assistance for senior citizens.' },
        { id: '8', service_name: 'Gardener', icon: '🌿', description: 'Lawn mowing, pruning, and full garden maintenance.' },
    ];

    const list = services.length > 0 ? services : fallback;

    return (
        <div style={{ padding: '60px 0 80px' }}>
            <div className="container">
                {/* Header */}
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} style={{ textAlign: 'center', marginBottom: 64 }}>
                    <h1 style={{ fontSize: 'clamp(32px, 5vw, 54px)', fontWeight: 900, marginBottom: 16, letterSpacing: '-1.5px' }}>
                        Our <span className="gradient-text">Services</span>
                    </h1>
                    <p style={{ color: '#64748b', fontSize: 17, maxWidth: 540, margin: '0 auto' }}>
                        Trusted professionals for every home need — available immediately or on schedule.
                    </p>
                </motion.div>

                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><span className="spinner" /></div>
                ) : (
                    <div className="r-grid-auto">
                        {list.map((service, i) => (
                            <motion.div key={service.id}
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.08 }}
                            >
                                <Link href={`/workers?service=${encodeURIComponent(service.service_name)}`} style={{ textDecoration: 'none', display: 'block', height: '100%' }}>
                                    <div className="card" style={{ padding: '36px 28px', height: '100%', cursor: 'pointer' }}>
                                        <div style={{ fontSize: 52, marginBottom: 20 }}>{service.icon}</div>
                                        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 10, color: '#e2e8f0' }}>{service.service_name}</h2>
                                        <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.7, marginBottom: 24 }}>{service.description}</p>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <span style={{ color: '#60a5fa', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                                                Find Workers <ArrowRight size={14} />
                                            </span>
                                            <span style={{ fontSize: 12, color: '#334155', background: 'rgba(255,255,255,0.04)', padding: '3px 10px', borderRadius: 8 }}>
                                                From ₹300/hr
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                )}

                {/* Info strip */}
                <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
                    style={{ marginTop: 64, background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(124,58,237,0.08))', border: '1px solid rgba(59,130,246,0.15)', borderRadius: 20, padding: '32px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
                    <div>
                        <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 6 }}>Can&apos;t find what you need?</h3>
                        <p style={{ color: '#64748b', fontSize: 14 }}>Contact us and we&apos;ll arrange a custom service for you.</p>
                    </div>
                    <button className="btn-secondary">Contact Support</button>
                </motion.div>
            </div>
        </div>
    );
}
