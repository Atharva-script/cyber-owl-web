import React, { useState } from 'react';
import { Download, Monitor } from 'lucide-react'; // Using Ban icon for restricted
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export default function DownloadSection() {
    const [activeTab, setActiveTab] = useState('windows');
    const navigate = useNavigate();
    const { user } = useAuth();
    const { t } = useLanguage();

    const downloads = {
        windows: {
            url: "#",
            size: "145 MB",
            version: "1.0.0 (64-bit)",
            instructions: t('download.rec'),
            enabled: true
        }
    };

    const handleDownloadClick = () => {
        if (!user) {
            navigate('/login', { state: { redirectTo: '/#download-section' } });
            return;
        }

        const url = downloads[activeTab]?.url;
        if (url && url !== '#') {
            window.location.href = url;
        }
    };

    return (
        <section id="download" style={{ padding: '80px 0', backgroundColor: 'transparent' }}>
            <div className="container">
                <h2 style={{ fontSize: '2.5rem', marginBottom: '48px', textAlign: 'center' }}>{t('download.title')}</h2>

                <div style={{
                    maxWidth: '1000px',
                    margin: '0 auto',
                    backgroundColor: 'var(--surface-color)',
                    borderRadius: '16px',
                    border: '1px solid var(--border-color)',
                    overflow: 'hidden',
                    display: 'grid',
                    gridTemplateColumns: '300px 1fr'
                }}>

                    {/* Sidebar Tabs */}
                    <div style={{ borderRight: '1px solid var(--border-color)', backgroundColor: 'rgba(0,0,0,0.02)' }}>
                        <button
                            onClick={() => setActiveTab('windows')}
                            style={{
                                width: '100%', padding: '24px', textAlign: 'left', border: 'none', background: activeTab === 'windows' ? 'var(--bg-color)' : 'transparent',
                                borderLeft: activeTab === 'windows' ? '4px solid var(--primary)' : '4px solid transparent',
                                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1.1rem', fontWeight: activeTab === 'windows' ? '600' : '400',
                                color: 'var(--text-color)'
                            }}
                        >
                            <Monitor size={20} /> Windows
                        </button>
                    </div>

                    {/* Content */}
                    <div style={{ padding: '48px' }}>
                        <h3 style={{ fontSize: '2rem', marginBottom: '8px' }}>
                            {t('download.windows')}
                        </h3>

                        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>{downloads.windows.version} • {downloads.windows.size}</p>
                        <button
                            className="btn btn-primary"
                            style={{ width: '100%', height: '64px', fontSize: '1.2rem', marginBottom: '16px' }}
                            onClick={handleDownloadClick}
                        >
                            <Download size={24} /> {t('download.btn')}
                        </button>

                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            {downloads.windows.instructions}<br />
                            {t('download.terms')}
                        </p>
                    </div>

                </div>
            </div>
        </section>
    );
}
