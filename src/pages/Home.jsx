import React, { useEffect } from 'react';
import Hero from '../components/sections/Hero';
import Download from '../components/sections/Download';
import FeatureShowcase from '../components/sections/FeatureShowcase';
import { ArrowRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Home() {
    const location = useLocation();
    const { t } = useLanguage();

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
                title="feature1.title"
                description="feature1.desc"
                image="/assets/dashboard.png"
                align="left"
                theme="light"
            />

            <FeatureShowcase
                title="feature2.title"
                description="feature2.desc"
                image="/assets/dashboard.png"
                align="right"
                theme="dark"
            />

            {/* Grid Links Section */}
            <section style={{ padding: '80px 0', backgroundColor: 'var(--surface-color)' }}>
                <div className="container">
                    <h2 style={{ textAlign: 'center', marginBottom: '48px', fontSize: '2rem' }}>{t('home.explore')}</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>

                        <Link to="/features" style={{ textDecoration: 'none', color: 'inherit' }}>
                            <div style={{ padding: '32px', background: 'var(--bg-color)', borderRadius: '12px', border: '1px solid var(--border-color)', height: '100%', transition: 'transform 0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>{t('home.feat_card_title')}</h3>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('home.feat_card_desc')}</p>
                                <span style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}>{t('home.feat_card_btn')} <ArrowRight size={16} /></span>
                            </div>
                        </Link>

                        <Link to="/docs" style={{ textDecoration: 'none', color: 'inherit' }}>
                            <div style={{ padding: '32px', background: 'var(--bg-color)', borderRadius: '12px', border: '1px solid var(--border-color)', height: '100%', transition: 'transform 0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>{t('home.docs_card_title')}</h3>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('home.docs_card_desc')}</p>
                                <span style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}>{t('home.docs_card_btn')} <ArrowRight size={16} /></span>
                            </div>
                        </Link>

                        <Link to="/installation" style={{ textDecoration: 'none', color: 'inherit' }}>
                            <div style={{ padding: '32px', background: 'var(--bg-color)', borderRadius: '12px', border: '1px solid var(--border-color)', height: '100%', transition: 'transform 0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>{t('home.inst_card_title')}</h3>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('home.inst_card_desc')}</p>
                                <span style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}>{t('home.inst_card_btn')} <ArrowRight size={16} /></span>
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
