'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, Star, MapPin, Filter, SlidersHorizontal } from 'lucide-react';

function StarRating({ rating }) {
    return (
        <span style={{ display: 'flex', gap: 2 }}>
            {[1, 2, 3, 4, 5].map(i => (
                <span key={i} className={i <= Math.round(rating) ? 'star' : 'star-empty'}>★</span>
            ))}
        </span>
    );
}

const servicesList = ['All', 'Electrician', 'Plumber', 'Home Cleaner', 'Cook', 'Driver', 'Babysitter', 'Elder Care', 'Gardener'];



function WorkersContent() {
    const searchParams = useSearchParams();
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedService, setSelectedService] = useState(searchParams.get('service') || 'All');
    const [searchLocation, setSearchLocation] = useState('');
    const [minRating, setMinRating] = useState(0);
    const [maxPrice, setMaxPrice] = useState(2000);
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        fetchWorkers();
    }, [selectedService]);

    const fetchWorkers = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (selectedService !== 'All') params.set('category', selectedService);
            const res = await fetch(`/api/workers?${params}`);
            const json = await res.json();
            setWorkers(json.workers || []);
        } catch {
            setWorkers([]);
        }
        setLoading(false);
    };

    const filtered = workers.filter(w => {
        const locMatch = !searchLocation || (w.location || '').toLowerCase().includes(searchLocation.toLowerCase());
        const ratingMatch = (w.rating || 0) >= minRating;
        const priceMatch = (w.hourly_rate || 0) <= maxPrice;
        return locMatch && ratingMatch && priceMatch;
    });

    return (
        <div style={{ padding: '40px 0 80px' }}>
            <div className="container">
                {/* Header */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 40 }}>
                    <h1 style={{ fontSize: 38, fontWeight: 800, marginBottom: 8, letterSpacing: '-1px', color: '#0f172a' }}>
                        Find <span style={{ color: '#3b82f6' }}>Workers</span>
                    </h1>
                    <p style={{ color: '#475569', fontSize: 15 }}>Browse verified professionals and book instantly</p>
                </motion.div>

                {/* Search + Filter Bar */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                    style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.06)', borderRadius: 14, padding: 20, marginBottom: 28, boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
                            <MapPin size={16} color="#475569" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                            <input className="input-field" style={{ paddingLeft: 40 }} placeholder="Location (city, area)" value={searchLocation} onChange={e => setSearchLocation(e.target.value)} />
                        </div>
                        <select className="input-field" style={{ flex: '0 0 180px' }} value={selectedService} onChange={e => setSelectedService(e.target.value)}>
                            {servicesList.map(s => <option key={s}>{s}</option>)}
                        </select>
                        <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary" style={{ gap: 8, whiteSpace: 'nowrap' }}>
                            <SlidersHorizontal size={16} /> Filters
                        </button>
                    </div>
                    {showFilters && (
                        <div style={{ display: 'flex', gap: 32, marginTop: 20, paddingTop: 20, borderTop: '1px solid rgba(0,0,0,0.06)', flexWrap: 'wrap' }}>
                            <div>
                                <label className="form-label">Min Rating: {minRating}★</label>
                                <input type="range" min={0} max={5} step={0.5} value={minRating} onChange={e => setMinRating(+e.target.value)} style={{ width: 180, accentColor: '#3b82f6' }} />
                            </div>
                            <div>
                                <label className="form-label">Max Price: ₹{maxPrice}/hr</label>
                                <input type="range" min={100} max={2000} step={50} value={maxPrice} onChange={e => setMaxPrice(+e.target.value)} style={{ width: 180, accentColor: '#3b82f6' }} />
                            </div>
                        </div>
                    )}
                </motion.div>

                {/* Service tabs */}
                <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 8, marginBottom: 28 }}>
                    {servicesList.map(s => (
                        <button key={s} onClick={() => setSelectedService(s)}
                            style={{
                                padding: '8px 18px', borderRadius: 20, fontSize: 14, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap', border: 'none',
                                background: selectedService === s ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'rgba(0,0,0,0.04)',
                                color: selectedService === s ? 'white' : '#475569',
                                boxShadow: selectedService === s ? '0 4px 15px rgba(59,130,246,0.3)' : 'none',
                                transition: 'all 0.2s',
                            }}>
                            {s}
                        </button>
                    ))}
                </div>

                {/* Results */}
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><span className="spinner" /></div>
                ) : filtered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 80, color: '#475569' }}>
                        <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
                        <p>No workers found. Try adjusting filters.</p>
                    </div>
                ) : (
                    <div>
                        <p style={{ color: '#64748b', fontSize: 14, marginBottom: 20 }}>{filtered.length} worker{filtered.length !== 1 ? 's' : ''} found</p>
                        <div className="r-grid-auto" style={{ '--min': '300px' }}>
                            {filtered.map((worker, i) => (
                                <motion.div key={worker.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                                    <div className="card" style={{ padding: 24 }}>
                                        <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
                                            <div style={{
                                                width: 56, height: 56, borderRadius: 14,
                                                background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontSize: 22, fontWeight: 700, color: 'white', flexShrink: 0,
                                            }}>
                                                {(worker.profiles?.name || worker.name || 'W')[0].toUpperCase()}
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#0f172a' }}>
                                                    {worker.profiles?.name || worker.name}
                                                </h3>
                                                <span style={{ fontSize: 13, color: '#60a5fa', fontWeight: 600, display: 'block', marginBottom: 4 }}>{worker.service_category}</span>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <StarRating rating={worker.rating || 0} />
                                                    <span style={{ fontSize: 12, color: '#64748b' }}>({worker.total_reviews || 0})</span>
                                                </div>
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontSize: 18, fontWeight: 800, color: '#3b82f6' }}>₹{worker.hourly_rate}</div>
                                                <div style={{ fontSize: 11, color: '#64748b' }}>/hour</div>
                                                <div style={{ marginTop: 4 }}>
                                                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: worker.is_available ? 'rgba(74,222,128,0.12)' : 'rgba(248,113,113,0.12)', color: worker.is_available ? '#4ade80' : '#f87171' }}>
                                                        {worker.is_available ? '● Available' : '● Busy'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6, marginBottom: 16, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{worker.bio}</p>

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: 12 }}>
                                                <MapPin size={13} /> {worker.location || 'India'}
                                                <span style={{ color: '#334155' }}>•</span>
                                                <span>{worker.experience} yrs exp</span>
                                            </div>
                                            <Link href={`/workers/${worker.id}`} className="btn-primary" style={{ textDecoration: 'none', padding: '8px 16px', fontSize: 13 }}>
                                                View Profile
                                            </Link>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function WorkersPage() {
    return (
        <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}><span className="spinner" /></div>}>
            <WorkersContent />
        </Suspense>
    );
}
