import React, { useState } from 'react';
import { Download, Monitor, Smartphone, Shield, Zap, RefreshCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

import { useLanguage } from '../../context/LanguageContext';

export default function DownloadSection() {
    const [activeTab, setActiveTab] = useState('windows');
    const navigate = useNavigate();
    const { t } = useLanguage();

    const downloads = {
        windows: { url: "#", size: "145 MB", version: "1.0.0", enabled: true, icon: Monitor, label: 'Windows', btnText: 'Download Windows Installer' },
        android: { url: "#", size: "25 MB", version: "1.0.0", enabled: true, icon: Smartphone, label: 'Android', btnText: 'Download Android APK' }
    };

    const platforms = [
        { id: 'windows', icon: Monitor, label: 'Windows' },
        { id: 'android', icon: Smartphone, label: 'Android' }
    ];

    const features = [
        { icon: Shield, text: 'download.feature.realtime' },
        { icon: Zap, text: 'download.feature.privacy' },
        { icon: RefreshCcw, text: 'download.feature.updates' }
    ];

    const handleDownloadClick = () => {
        // Auth check removed
        const url = downloads[activeTab]?.url;
        if (url && url !== '#') window.location.href = url;
    };

    return (
        <section id="download" style={{ padding: '80px 0', backgroundColor: 'transparent', position: 'relative' }}>
            <div className="container" style={{ maxWidth: '800px' }}>
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <motion.h2
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        style={{ fontSize: '2.5rem', marginBottom: '16px', fontWeight: '700', color: 'var(--text-color)' }}
                    >
                        {t('download.title')}
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}
                    >
                        {t('download.subtitle')}
                    </motion.p>
                </div>

                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '40px',
                    marginBottom: '48px',
                    flexWrap: 'wrap'
                }}>
                    {features.map(({ icon: Icon, text }, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 + index * 0.1 }}
                            style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-color)' }}
                        >
                            <div style={{
                                padding: '8px',
                                background: 'rgba(122, 47, 232, 0.1)',
                                borderRadius: '8px',
                                color: 'var(--primary)'
                            }}>
                                <Icon size={20} />
                            </div>
                            <span style={{ fontWeight: 500 }}>{t(text)}</span>
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 }}
                    style={{
                        background: 'var(--surface-color)', // Kept surface for contrast but can be lighter
                        borderRadius: '16px', // Reduced radius
                        padding: '32px', // Reduced padding
                        border: '1px solid var(--border-color)',
                        position: 'relative',
                        overflow: 'hidden',
                        maxWidth: '700px', // Constrain width
                        margin: '0 auto' // Center
                        // Removed large shadow
                    }}
                >
                    <div style={{
                        position: 'absolute',
                        top: 0, left: 0, right: 0, height: '2px', // Thinner line
                        background: 'linear-gradient(90deg, var(--primary), var(--secondary))'
                    }}></div>

                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: '8px',
                        marginBottom: '24px' // Reduced margin
                    }}>
                        {platforms.map(({ id, icon: Icon, label }) => (
                            <button
                                key={id}
                                onClick={() => setActiveTab(id)}
                                style={{
                                    padding: '8px 16px', // Smaller buttons
                                    border: '1px solid',
                                    borderColor: activeTab === id ? 'var(--primary)' : 'transparent', // Minimal border
                                    borderRadius: '8px',
                                    background: activeTab === id ? 'rgba(122, 47, 232, 0.05)' : 'transparent',
                                    color: activeTab === id ? 'var(--primary)' : 'var(--text-secondary)',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    fontSize: '0.9rem',
                                    fontWeight: '500',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <Icon size={16} /> {label}
                            </button>
                        ))}
                    </div>

                    <div style={{ textAlign: 'center' }}>
                        <div style={{ marginBottom: '24px' }}>
                            <span style={{
                                fontSize: '2rem', // Smaller font
                                fontWeight: '700',
                                color: 'var(--text-color)',
                                display: 'block',
                                marginBottom: '4px'
                            }}>
                                v{downloads[activeTab].version}
                            </span>
                            <span style={{
                                fontSize: '0.9rem',
                                color: 'var(--text-secondary)',
                            }}>
                                {downloads[activeTab].size} • {activeTab === 'windows' ? 'Requires Windows 10/11 (64-bit)' : 'Requires Android 8.0 or higher'}
                            </span>
                        </div>

                        <button
                            onClick={handleDownloadClick}
                            style={{
                                padding: '12px 32px', // Compact button
                                fontSize: '1rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '10px',
                                background: 'var(--primary)', // Solid color for clean look
                                color: '#fff',
                                border: 'none',
                                borderRadius: '8px',
                                fontWeight: '500',
                                cursor: 'pointer',
                                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-1px)';
                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(122, 47, 232, 0.2)'; // Subtle shadow
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            <Download size={20} /> {downloads[activeTab].btnText}
                        </button>

                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '16px', opacity: 0.7 }}>
                            {t('download.terms')}
                        </p>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
