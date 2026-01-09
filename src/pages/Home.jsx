import React, { useEffect } from 'react';
import Hero from '../components/Hero';
import Download from '../components/Download';
import FeatureShowcase from '../components/FeatureShowcase';
import { ArrowRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function Home() {
    const location = useLocation();

    useEffect(() => {
        if (location.hash === '#download-section') {
            document.getElementById('download-section')?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [location.hash]);

    return (
        <>
            <Hero />

            {/* Feature Drops - Android Style */}
            <FeatureShowcase
                title="AI-Powered Detection"
                description="Cyber Owl uses state-of-the-art Natural Language Processing models to identify toxic comments, hate speech, and harassment in real-time. Our DistilBERT-based engine ensures high accuracy with minimal latency."
                image="/assets/dashboard.png"
                align="left"
                theme="light"
            />

            <FeatureShowcase
                title="Real-Time Monitoring Dashboard"
                description="Get a comprehensive view of digital interactions. The dashboard provides live updates, visual traffic analysis, and immediate alerts for flagged content, allowing guardians to act swiftly."
                image="/assets/dashboard.png"
                align="right"
                theme="dark"
            />

            {/* Grid Links Section */}
            <section style={{ padding: '80px 0', backgroundColor: 'var(--surface-color)' }}>
                <div className="container">
                    <h2 style={{ textAlign: 'center', marginBottom: '48px', fontSize: '2rem' }}>Explore Cyber Owl</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>

                        <Link to="/features" style={{ textDecoration: 'none', color: 'inherit' }}>
                            <div style={{ padding: '32px', background: 'var(--bg-color)', borderRadius: '12px', border: '1px solid var(--border-color)', height: '100%', transition: 'transform 0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>Features</h3>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Deep dive into our AI capabilities.</p>
                                <span style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}>Learn More <ArrowRight size={16} /></span>
                            </div>
                        </Link>

                        <Link to="/docs" style={{ textDecoration: 'none', color: 'inherit' }}>
                            <div style={{ padding: '32px', background: 'var(--bg-color)', borderRadius: '12px', border: '1px solid var(--border-color)', height: '100%', transition: 'transform 0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>Documentation</h3>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Setup guides and API references.</p>
                                <span style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}>Read Docs <ArrowRight size={16} /></span>
                            </div>
                        </Link>

                        <Link to="/installation" style={{ textDecoration: 'none', color: 'inherit' }}>
                            <div style={{ padding: '32px', background: 'var(--bg-color)', borderRadius: '12px', border: '1px solid var(--border-color)', height: '100%', transition: 'transform 0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>Installation</h3>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Get started in minutes.</p>
                                <span style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}>Install Now <ArrowRight size={16} /></span>
                            </div>
                        </Link>

                    </div>
                </div>
            </section>

            <div id="download-section">
                <Download />
            </div>
        </>
    );
}
