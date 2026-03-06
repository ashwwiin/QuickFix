'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react';

export default function AdminServicesClient({ initialServices }) {
    const [services, setServices] = useState(initialServices);
    const [showModal, setShowModal] = useState(false);
    const [editService, setEditService] = useState(null);
    const [form, setForm] = useState({ service_name: '', icon: '', description: '' });
    const [saving, setSaving] = useState(false);

    const openCreate = () => { setEditService(null); setForm({ service_name: '', icon: '', description: '' }); setShowModal(true); };
    const openEdit = (s) => { setEditService(s); setForm({ service_name: s.service_name, icon: s.icon, description: s.description }); setShowModal(true); };

    const handleSave = async () => {
        if (!form.service_name.trim()) return toast.error('Service name required');
        setSaving(true);
        try {
            const endpoint = '/api/admin/action';
            const action = editService ? 'update_service' : 'create_service';

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, id: editService?.id, ...form })
            });
            const json = await res.json();

            if (!res.ok) throw new Error(json.error || 'Failed to save');

            if (editService) {
                setServices(prev => prev.map(s => s.id === editService.id ? { ...s, ...form } : s));
            } else if (json.data) {
                setServices(prev => [...prev, json.data]);
            }
            toast.success(editService ? 'Service updated!' : 'Service added!');
            setShowModal(false);
        } catch (e) {
            toast.error(e.message || 'Operation failed');
        }
        setSaving(false);
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this service?')) return;
        try {
            const res = await fetch('/api/admin/action', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete_service', id })
            });
            if (!res.ok) throw new Error('Failed to delete');
            setServices(prev => prev.filter(s => s.id !== id));
            toast.success('Service deleted');
        } catch {
            toast.error('Failed to delete service');
        }
    };

    return (
        <>
            <div className="admin-header">
                <div>
                    <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, letterSpacing: '-1px' }}>Service <span className="gradient-text">Categories</span></h1>
                    <p style={{ color: '#64748b', fontSize: 14 }}>Manage available service types and their descriptions</p>
                </div>
                <button onClick={openCreate} className="btn-primary" style={{ gap: 10, padding: '12px 24px', borderRadius: 12, fontWeight: 700 }}>
                    <Plus size={20} /> Add Service
                </button>
            </div>

            {services.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 100, background: '#fff', borderRadius: 24, border: '2px dashed #e2e8f0' }}>
                    <div style={{ fontSize: 56, marginBottom: 20 }}>⚙️</div>
                    <h3 style={{ fontWeight: 800, fontSize: 18, color: '#0f172a', marginBottom: 8 }}>No Services Yet</h3>
                    <p style={{ color: '#64748b' }}>Start by adding your first service category to the platform.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
                    {services.map((s, i) => (
                        <motion.div key={s.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                            <div className="admin-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ fontSize: 44, marginBottom: 20 }}>{s.icon}</div>
                                <div style={{ fontWeight: 800, fontSize: 18, color: '#0f172a', marginBottom: 10 }}>{s.service_name}</div>
                                <p style={{ color: '#64748b', fontSize: 14, lineHeight: 1.6, marginBottom: 24, flex: 1 }}>{s.description}</p>
                                <div style={{ display: 'flex', gap: 12 }}>
                                    <button onClick={() => openEdit(s)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center', padding: '10px', fontSize: 14, fontWeight: 700, background: '#f1f5f9', color: '#1e293b', border: 'none', borderRadius: 10 }}>
                                        <Pencil size={15} /> Edit
                                    </button>
                                    <button onClick={() => handleDelete(s.id)} className="btn-danger" style={{ flex: 1, justifyContent: 'center', padding: '10px', fontSize: 14, fontWeight: 700, background: '#fff', color: '#ef4444', border: '1px solid #fee2e2', borderRadius: 10 }}>
                                        <Trash2 size={15} /> Delete
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            <AnimatePresence>
                {showModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: 24 }}
                        onClick={() => setShowModal(false)}>
                        <motion.div initial={{ scale: 0.9, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
                            style={{ background: '#ffffff', borderRadius: 24, padding: 40, maxWidth: 480, width: '100%', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)' }}
                            onClick={e => e.stopPropagation()}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                                <h2 style={{ fontWeight: 900, fontSize: 24, letterSpacing: '-0.5px' }}>{editService ? 'Edit Service' : 'New Service'}</h2>
                                <button onClick={() => setShowModal(false)} style={{ background: '#f1f5f9', border: 'none', color: '#64748b', padding: 8, borderRadius: 10, cursor: 'pointer' }}><X size={20} /></button>
                            </div>
                            <div className="form-group" style={{ marginBottom: 20 }}>
                                <label className="form-label" style={{ color: '#475569', fontWeight: 600 }}>Service Title</label>
                                <input className="input-field" value={form.service_name} onChange={e => setForm(f => ({ ...f, service_name: e.target.value }))} placeholder="e.g. Plumbing Professional" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }} />
                            </div>
                            <div className="form-group" style={{ marginBottom: 20 }}>
                                <label className="form-label" style={{ color: '#475569', fontWeight: 600 }}>Category Icon (Emoji)</label>
                                <input className="input-field" value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} placeholder="e.g. 🔧" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }} />
                            </div>
                            <div className="form-group" style={{ marginBottom: 32 }}>
                                <label className="form-label" style={{ color: '#475569', fontWeight: 600 }}>Service Description</label>
                                <textarea className="input-field" rows={4} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Briefly describe what this service category covers..." style={{ resize: 'vertical', background: '#f8fafc', border: '1px solid #e2e8f0' }} />
                            </div>
                            <button onClick={handleSave} disabled={saving} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: 16, fontWeight: 700, gap: 10, borderRadius: 14 }}>
                                {saving ? <><span className="spinner" style={{ width: 20, height: 20, border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite' }} /> Saving...</> : <><Check size={20} /> {editService ? 'Update Service' : 'Launch Service'}</>}
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
