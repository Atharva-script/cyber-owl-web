import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

import { useLanguage } from '../../context/LanguageContext';

export default function CTABanner() {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const scrollToDownload = () => {
        // Auth check removed
        document.getElementById('download-section')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section style={{
            padding: '48px 0',
            background: 'rgba(122, 47, 232, 0.04)',
            borderTop: '1px solid rgba(122, 47, 232, 0.1)',
            borderBottom: '1px solid rgba(122, 47, 232, 0.1)'
        }}>
            <div className="container" style={{ textAlign: 'center' }}>
                <motion.h2
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '12px', color: 'var(--text-color)' }}
                >
                    {t('cta.title')}
                </motion.h2>
                <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '20px', maxWidth: '500px', margin: '0 auto 20px' }}
                >
                    {t('cta.subtitle')}
                </motion.p>
                <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    whileHover={{ scale: 1.02 }}
                    onClick={scrollToDownload}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '12px 24px',
                        background: 'rgba(122, 47, 232, 0.9)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        fontSize: '0.95rem',
                        transition: 'background 0.2s ease'
                    }}
                >
                    {t('cta.download')} <ArrowRight size={16} />
                </motion.button>
            </div>
        </section>
    );
}
