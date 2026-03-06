'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { Search, Star, Shield, Clock, ChevronRight, ArrowRight } from 'lucide-react';

const stats = [
  { label: 'Verified Workers', value: '5,000+' },
  { label: 'Bookings Completed', value: '50,000+' },
  { label: 'Cities Covered', value: '25+' },
  { label: 'Customer Rating', value: '4.8★' },
];

const howItWorks = [
  { step: '01', title: 'Choose a Service', desc: 'Pick from 8+ categories — electrician, plumber, cleaner, and more.' },
  { step: '02', title: 'Select a Worker', desc: 'Browse verified profiles with ratings, reviews, and real-time availability.' },
  { step: '03', title: 'Book & Pay', desc: 'Confirm instantly or schedule ahead. Pay securely after the job is done.' },
];

const features = [
  { icon: <Shield size={22} />, title: 'Verified Workers', desc: 'All workers go through ID verification and background checks.' },
  { icon: <Clock size={22} />, title: 'Instant Booking', desc: 'Need help now? Book immediately and get a worker at your door.' },
  { icon: <Star size={22} />, title: 'Rated & Reviewed', desc: 'Real reviews from real customers to help you choose confidently.' },
];

export default function HomePage() {
  const [services, setServices] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let mounted = true;
    const fetchServices = async () => {
      try {
        const { data } = await supabase.from('services').select('*');
        if (mounted && data && data.length > 0) {
          setServices(data);
        }
      } catch (e) {
        console.error('Failed to fetch services:', e);
      }
    };
    fetchServices();
    return () => { mounted = false; };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) window.location.href = `/workers?service=${encodeURIComponent(searchQuery)}`;
  };

  return (
    <div>
      {/* Hero Section */}
      <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }} className="hero-section">
        <div className="orb" style={{ width: 600, height: 600, background: '#3b82f6', opacity: 0.08, top: '-200px', right: '-200px' }} />
        <div className="orb" style={{ width: 400, height: 400, background: '#8b5cf6', opacity: 0.08, bottom: '-100px', left: '-100px' }} />
        <div className="orb" style={{ width: 300, height: 300, background: '#ec4899', opacity: 0.05, top: '40%', left: '30%' }} />

        <div className="container" style={{ position: 'relative', zIndex: 1, padding: '140px 24px 80px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 64, flexWrap: 'wrap' }}>
            {/* Left Content */}
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} style={{ flex: '1 1 500px', maxWidth: 640 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(124,58,237,0.1))', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 100, padding: '8px 20px', marginBottom: 24, fontSize: 13, color: '#4f46e5', fontWeight: 600, boxShadow: '0 4px 12px rgba(124,58,237,0.05)' }}>
                <span style={{ fontSize: 16 }}>✨</span> On-demand professionals — available 24/7
              </div>

              <h1 style={{ fontSize: 'clamp(46px, 6vw, 76px)', fontWeight: 900, lineHeight: 1.05, marginBottom: 24, letterSpacing: '-2px', color: '#0f172a' }}>
                Your everyday tasks,<br />
                <span style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', paddingRight: '10px' }}>sorted in minutes.</span>
              </h1>
              <p style={{ fontSize: 19, color: '#475569', lineHeight: 1.6, marginBottom: 40, maxWidth: 580 }}>
                Book trusted experts for driving, cleaning, plumbing, cooking, and more — instantly or on your schedule. Verified professionals, transparent pricing.
              </p>

              {/* Search bar */}
              <form onSubmit={handleSearch} className="hero-search" style={{ display: 'flex', gap: 8, maxWidth: 580, marginBottom: 36, background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.8)', borderRadius: 20, padding: 8, boxShadow: '0 24px 48px rgba(0,0,0,0.06), inset 0 2px 6px rgba(255,255,255,0.6)' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <Search size={20} color="#64748b" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    placeholder="What service do you need?"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: '#0f172a', fontSize: 16, padding: '16px 16px 16px 48px', fontFamily: 'Inter, sans-serif' }}
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ borderRadius: 14, padding: '14px 32px', fontSize: 16, background: 'linear-gradient(135deg, #2563eb, #4f46e5)', border: 'none', boxShadow: '0 8px 20px rgba(79,70,229,0.3)' }}>
                  Search <ArrowRight size={18} />
                </button>
              </form>

              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, fontSize: 14, color: '#64748b' }}>
                <span style={{ fontWeight: 600, color: '#0f172a', marginRight: 4 }}>Popular:</span>
                {['Driver', 'Cook', 'Home Cleaner', 'Electrician'].map((s, i) => (
                  <Link key={s} href={`/workers?service=${s}`} style={{ color: '#4f46e5', textDecoration: 'none', padding: '6px 14px', background: 'rgba(79,70,229,0.06)', borderRadius: 100, fontSize: 13, border: '1px solid rgba(79,70,229,0.15)', transition: 'all 0.2s', fontWeight: 600 }}>
                    {s}
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Right Images (Premium Collage) */}
            <motion.div initial={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 0.8, delay: 0.2 }} style={{ flex: '1 1 450px', position: 'relative', display: 'flex', justifyContent: 'center' }}>
              <div style={{ position: 'relative', width: '100%', maxWidth: 520, aspectRatio: '4/5' }}>

                {/* Main Portrait Image */}
                <div style={{ position: 'absolute', top: 0, right: 0, width: '85%', height: '85%', borderRadius: 32, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.05)', zIndex: 1, background: '#f1f5f9' }}>
                  <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=800&h=1000" alt="Professional Work" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>

                {/* Secondary Overlapping Image */}
                <div style={{ position: 'absolute', bottom: 0, left: 0, width: '55%', height: '45%', borderRadius: 24, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.15), 0 0 0 6px #ffffff', zIndex: 2, background: '#e2e8f0' }}>
                  <img src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=600&h=500" alt="Specialized Service" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>

                {/* Floating Verified Badge */}
                <div style={{ position: 'absolute', top: '15%', left: '-5%', background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(16px)', padding: '14px 22px', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 20px 40px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.6), 0 0 0 1px rgba(0,0,0,0.04)', zIndex: 3, animation: 'fadeUp 1s ease 0.6s backwards' }}>
                  <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 8px 16px rgba(16,185,129,0.25)' }}>
                    <Shield size={22} color="white" fill="white" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, color: '#0f172a', fontSize: 16 }}>100% Verified</div>
                    <div style={{ color: '#64748b', fontSize: 13, fontWeight: 500 }}>Trusted Experts</div>
                  </div>
                </div>

                {/* Floating Rating Badge */}
                <div className="mob-hide" style={{ position: 'absolute', bottom: '25%', right: '-8%', background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(16px)', padding: '14px 22px', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 20px 40px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.6), 0 0 0 1px rgba(0,0,0,0.04)', zIndex: 3, animation: 'fadeUp 1s ease 0.8s backwards' }}>
                  <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'linear-gradient(135deg, #fbbf24, #f59e0b)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 8px 16px rgba(251,191,36,0.3)' }}>
                    <Star size={22} color="white" fill="white" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, color: '#0f172a', fontSize: 16 }}>4.9/5 Rating</div>
                    <div style={{ color: '#64748b', fontSize: 13, fontWeight: 500 }}>From 50k+ reviews</div>
                  </div>
                </div>

              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: '60px 0', borderTop: '1px solid rgba(0,0,0,0.04)', borderBottom: '1px solid rgba(0,0,0,0.04)', background: 'rgba(241,245,249,0.5)' }}>
        <div className="container">
          <div className="r-grid-4 stats-row-4">
            {stats.map((stat, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}>
                <div style={{ fontSize: 36, fontWeight: 900, background: 'linear-gradient(135deg, #3b82f6, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 6 }}>
                  {stat.value}
                </div>
                <div style={{ color: '#475569', fontSize: 14, fontWeight: 500 }}>{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="section">
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontSize: 42, fontWeight: 800, marginBottom: 14, letterSpacing: '-1px', color: '#0f172a' }}>All Services</h2>
            <p style={{ color: '#475569', fontSize: 16, maxWidth: 480, margin: '0 auto' }}>From electrical repairs to eldercare — we've got every home need covered.</p>
          </motion.div>

          <div className="r-grid-auto">
            {(services.length > 0 ? services : [
              { id: '1', service_name: 'Electrician', icon: '⚡', description: 'Fix wiring and electrical issues' },
              { id: '2', service_name: 'Plumber', icon: '🔧', description: 'Pipes, taps, and drainage' },
              { id: '3', service_name: 'Home Cleaner', icon: '🧹', description: 'Deep cleaning and sanitization' },
              { id: '4', service_name: 'Cook', icon: '🍳', description: 'Home-cooked meals' },
              { id: '5', service_name: 'Driver', icon: '🚗', description: 'Personal driver services' },
              { id: '6', service_name: 'Babysitter', icon: '👶', description: 'Safe childcare' },
              { id: '7', service_name: 'Elder Care', icon: '🤝', description: 'Senior citizen assistance' },
              { id: '8', service_name: 'Gardener', icon: '🌿', description: 'Lawn and garden care' },
            ]).map((service, i) => (
              <motion.div key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                viewport={{ once: true }}
              >
                <Link href={`/workers?service=${encodeURIComponent(service.service_name)}`} style={{ textDecoration: 'none', display: 'block' }}>
                  <div className="card" style={{ padding: '28px 24px', cursor: 'pointer', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ width: 64, height: 64, borderRadius: 16, background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, marginBottom: 20, border: '1px solid #e2e8f0' }}>{service.icon}</div>
                    <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: '#0f172a' }}>{service.service_name}</h3>
                    <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.6, marginBottom: 20 }}>{service.description}</p>
                    <div style={{ display: 'flex', alignItems: 'center', color: '#3b82f6', fontSize: 14, fontWeight: 600, gap: 4 }}>
                      Book now <ChevronRight size={16} />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="section" style={{ background: '#f8fafc', borderTop: '1px solid rgba(0,0,0,0.04)' }}>
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontSize: 42, fontWeight: 800, marginBottom: 14, letterSpacing: '-1px', color: '#0f172a' }}>How it works</h2>
            <p style={{ color: '#475569', fontSize: 16 }}>Getting help is as easy as 1-2-3</p>
          </motion.div>
          <div className="r-grid-3 how-grid">
            {howItWorks.map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }} viewport={{ once: true }}>
                <div className="card" style={{ padding: '36px 28px', borderRadius: 20, height: '100%', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: 64, fontWeight: 900, color: '#cbd5e1', marginBottom: 20, letterSpacing: '-2px', opacity: 0.5 }}>{item.step}</div>
                  <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12, color: '#0f172a' }}>{item.title}</h3>
                  <p style={{ color: '#475569', lineHeight: 1.7, fontSize: 15 }}>{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section">
        <div className="container">
          <div className="r-grid-2 why-grid" style={{ gap: 64, alignItems: 'center' }}>
            {/* Left Image Placeholder */}
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} style={{ position: 'relative' }}>
              <div style={{ width: '100%', aspectRatio: '1/1', borderRadius: 32, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}>
                <img src="https://images.unsplash.com/photo-1540553016722-983e48a2cd10?auto=format&fit=crop&q=80&w=800&h=800" alt="Happy Customer" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ position: 'absolute', top: 40, right: -30, background: '#ffffff', padding: '16px 24px', borderRadius: 16, boxShadow: '0 12px 30px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', animation: 'fadeUp 1s ease 0.4s backwards' }}>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#3b82f6', marginBottom: 4 }}>50k+</div>
                <div style={{ fontSize: 14, color: '#475569', fontWeight: 500 }}>Happy Customers</div>
              </div>
            </motion.div>

            {/* Right Text */}
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 style={{ fontSize: 40, fontWeight: 800, marginBottom: 16, letterSpacing: '-1px', color: '#0f172a' }}>Why choose <span style={{ color: '#3b82f6' }}>QuickFix</span>?</h2>
              <p style={{ color: '#475569', fontSize: 16, lineHeight: 1.7, marginBottom: 40 }}>India's most trusted platform for on-demand home services. Quality, speed, and reliability — guaranteed.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                {features.map((f, i) => (
                  <div key={i} style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', flexShrink: 0, boxShadow: '0 4px 12px rgba(59,130,246,0.1)' }}>{f.icon}</div>
                    <div>
                      <h4 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8, color: '#0f172a' }}>{f.title}</h4>
                      <p style={{ color: '#475569', fontSize: 15, lineHeight: 1.6 }}>{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 48 }}>
                <Link href="/services" className="btn-primary" style={{ padding: '14px 32px' }}>
                  Explore Services <ArrowRight size={18} />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Box (Moved out of grid) */}
      <section className="section" style={{ padding: '40px 0 80px' }}>
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div style={{ background: 'linear-gradient(135deg, #eff6ff, #f8fafc)', border: '1px solid #e2e8f0', borderRadius: 32, padding: '64px 40px', textAlign: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.03)' }}>
              <div style={{ fontSize: 64, marginBottom: 20 }}>🏠</div>
              <h3 style={{ fontSize: 32, fontWeight: 800, marginBottom: 16, color: '#0f172a' }}>Need help at home?</h3>
              <p style={{ color: '#475569', marginBottom: 32, lineHeight: 1.6, fontSize: 18, maxWidth: 400, margin: '0 auto 32px' }}>Get a verified professional at your door in under 60 minutes.</p>
              <Link href="/services" className="btn-primary" style={{ textDecoration: 'none', justifyContent: 'center', fontSize: 16, padding: '14px 32px' }}>
                Book a Service <ArrowRight size={18} />
              </Link>
              <p style={{ marginTop: 16, color: '#475569', fontSize: 13 }}>No subscription. Pay per job.</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Worker CTA */}
      <section style={{ padding: '100px 0', background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)', borderTop: '1px solid #e2e8f0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 style={{ fontSize: 44, fontWeight: 900, marginBottom: 20, color: '#0f172a', letterSpacing: '-1px' }}>Are you a skilled professional?</h2>
            <p style={{ color: '#475569', fontSize: 18, lineHeight: 1.6, marginBottom: 40, maxWidth: 560, margin: '0 auto 40px' }}>Join 5,000+ workers earning on QuickFix. Set your own schedule, choose your rate, grow your income safely.</p>
            <Link href="/worker/register" className="btn-primary" style={{ textDecoration: 'none', justifyContent: 'center', fontSize: 16, padding: '16px 40px' }}>
              Join as a Worker →
            </Link>
          </motion.div>
        </div>
      </section>

      <style jsx global>{`
        @media (max-width: 768px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .how-grid { grid-template-columns: 1fr !important; }
          .why-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 480px) {
          .services-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </div>
  );
}
