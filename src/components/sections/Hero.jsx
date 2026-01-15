import React from 'react';
import { motion as Motion } from 'framer-motion';
import { Download, ArrowRight, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { useLanguage } from '../../context/LanguageContext';
import TiltImage from '../common/TiltImage';
import './Hero.css';

export default function Hero() {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const scrollToDownload = () => {
        // Auth check removed
        document.getElementById('download-section')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section className="hero-section" style={{
            background: 'transparent',
            color: 'var(--text-color)',
            padding: '80px 0 60px',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <div className="container" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '40px', alignItems: 'center' }}>

                <div className="hero-content" style={{ textAlign: 'left', maxWidth: '100%' }}>
                    <Motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h1 style={{
                            fontSize: '3.5rem',
                            lineHeight: '1.1',
                            fontWeight: '700',
                            marginBottom: '24px',
                            color: 'var(--text-color)'
                        }}>
                            {t('hero.title')}
                        </h1>

                        <p style={{
                            fontSize: '1.5rem',
                            color: 'var(--text-secondary)',
                            marginBottom: '32px',
                            fontWeight: '400',
                            lineHeight: '1.4'
                        }}>
                            {t('hero.subtitle')}
                        </p>

                        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                            <button
                                onClick={scrollToDownload}
                                style={{
                                    height: '56px',
                                    padding: '0 32px',
                                    borderRadius: '28px',
                                    fontSize: '1.1rem',
                                    background: '#ffa804e6',
                                    color: '#fff',
                                    border: 'none',
                                    fontWeight: '500',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    transition: 'background 0.2s ease'
                                }}
                            >
                                {t('hero.download')}
                            </button>

                            <button
                                onClick={() => navigate('/release-notes')}
                                style={{
                                    height: '56px',
                                    padding: '0 24px',
                                    borderRadius: '28px',
                                    fontSize: '1.1rem',
                                    color: 'rgba(122, 47, 232, 0.9)',
                                    background: 'transparent',
                                    border: '1px solid rgba(122, 47, 232, 0.3)',
                                    fontWeight: '500',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    transition: 'border-color 0.2s ease'
                                }}
                            >
                                {t('hero.release')}
                            </button>
                        </div>
                    </Motion.div>
                </div>

                <Motion.div
                    className="hero-image"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    style={{ position: 'relative' }}
                >
                    <TiltImage src="/assets/dashboard.png" alt="Cyber Owl Dashboard" />
                </Motion.div>
            </div>
        </section>
    );
}
