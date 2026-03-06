'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function WorkerAvailabilityPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [workerId, setWorkerId] = useState(null);
    const [availId, setAvailId] = useState(null);
    const [selectedDays, setSelectedDays] = useState(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
    const [hoursStart, setHoursStart] = useState('08:00');
    const [hoursEnd, setHoursEnd] = useState('20:00');
    const [isAvailable, setIsAvailable] = useState(true);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) { router.push('/login'); return; }
        const fetchAvailability = async () => {
            if (!user) return;
            try {
                const res = await fetch('/api/worker/availability');
                const json = await res.json();
                if (json.worker) {
                    setWorkerId(json.worker.id);
                    setIsAvailable(json.worker.is_available);
                }
                if (json.availability) {
                    setAvailId(json.availability.id);
                    setSelectedDays(json.availability.available_days || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
                    setHoursStart(json.availability.hours_start || '08:00');
                    setHoursEnd(json.availability.hours_end || '20:00');
                }
            } catch (e) {
                console.error(e);
            }
            setLoading(false);
        };
        if (user && !authLoading) fetchAvailability();
        else if (!authLoading) setLoading(false);
    }, [user, authLoading]);

    const toggleDay = (day) => setSelectedDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);

    const handleSave = async () => {
        if (!workerId) return;
        setSaving(true);
        try {
            const res = await fetch('/api/worker/availability', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ workerId, availId, isAvailable, selectedDays, hoursStart, hoursEnd })
            });
            if (!res.ok) throw new Error('Failed to save');
            toast.success('Availability updated!');
        } catch { toast.error('Failed to save'); }
        setSaving(false);
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 120 }}><span className="spinner" style={{ width: 48, height: 48 }} /></div>;

    return (
        <div style={{ padding: '40px 0 80px' }}>
            <div className="container" style={{ maxWidth: 640 }}>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 36 }}>
                    <h1 style={{ fontSize: 34, fontWeight: 800, marginBottom: 8 }}>Set <span className="gradient-text">Availability</span></h1>
                    <p style={{ color: '#64748b' }}>Control when customers can book you</p>
                </motion.div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {/* Active toggle */}
                    <div className="glass" style={{ borderRadius: 18, padding: 28 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Available for Work</h3>
                                <p style={{ color: '#64748b', fontSize: 13 }}>Turn off if you're taking a break</p>
                            </div>
                            <button onClick={() => setIsAvailable(!isAvailable)} style={{
                                width: 52, height: 28, borderRadius: 14, border: 'none', cursor: 'pointer',
                                background: isAvailable ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'rgba(0,0,0,0.15)',
                                position: 'relative', transition: 'all 0.3s',
                            }}>
                                <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'white', position: 'absolute', top: 3, left: isAvailable ? 27 : 3, transition: 'left 0.3s', boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }} />
                            </button>
                        </div>
                    </div>

                    {/* Working days */}
                    <div className="glass" style={{ borderRadius: 18, padding: 28 }}>
                        <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Working Days</h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                            {DAYS.map(day => (
                                <button key={day} type="button" onClick={() => toggleDay(day)} style={{
                                    padding: '10px 18px', borderRadius: 20, fontSize: 14, fontWeight: 500, cursor: 'pointer', border: 'none',
                                    background: selectedDays.includes(day) ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'rgba(0,0,0,0.04)',
                                    color: selectedDays.includes(day) ? 'white' : '#475569', transition: 'all 0.2s',
                                    boxShadow: selectedDays.includes(day) ? '0 4px 12px rgba(59,130,246,0.3)' : 'none',
                                }}>
                                    {day.slice(0, 3)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Working hours */}
                    <div className="glass" style={{ borderRadius: 18, padding: 28 }}>
                        <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Working Hours</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Start Time</label>
                                <input type="time" className="input-field" value={hoursStart} onChange={e => setHoursStart(e.target.value)} />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">End Time</label>
                                <input type="time" className="input-field" value={hoursEnd} onChange={e => setHoursEnd(e.target.value)} />
                            </div>
                        </div>
                        <div style={{ marginTop: 16, padding: '12px 14px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 10, fontSize: 13, color: '#0369a1' }}>
                            ℹ️ You are available {selectedDays.length === 0 ? 'on no days' : `${selectedDays.length} day${selectedDays.length > 1 ? 's' : ''} a week`} from {hoursStart} to {hoursEnd}
                        </div>
                    </div>

                    <button onClick={handleSave} disabled={saving} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: 16 }}>
                        {saving ? <><span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> Saving...</> : 'Save Availability'}
                    </button>
                </div>
            </div>
        </div>
    );
}
