import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ReleaseNotes() {
    const { t } = useLanguage();

    const releases = [
        {
            version: "1.0.0",
            date: "2024-01-10",
            title: "Initial Launch",
            changes: [
                "Launched Cyber Owl for Windows",
                "Real-time toxicity detection in text",
                "Screenshot analysis for visual content",
                "Secure user authentication with Google support",
                "Interactive dashboard for monitoring alerts"
            ]
        },
        {
            version: "0.9.0",
            date: "2023-12-15",
            title: "Beta Release",
            changes: [
                "Beta testing with select user group",
                "Added multi-language support",
                "Performance optimization for background processes"
            ]
        }
    ];

    return (
        <div className="container" style={{ padding: '80px 24px', maxWidth: '800px' }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '40px', color: 'var(--text-secondary)' }}>
                <ArrowLeft size={20} /> Back to Home
            </Link>

            <h1 style={{ fontSize: '3rem', marginBottom: '16px' }}>Release Notes</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '60px', fontSize: '1.2rem' }}>
                Stay up to date with the latest improvements and features in Cyber Owl.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
                {releases.map((release, index) => (
                    <div key={index} style={{
                        border: '1px solid var(--border-color)',
                        borderRadius: '16px',
                        padding: '32px',
                        backgroundColor: 'var(--surface-color)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                            <h2 style={{ margin: 0, fontSize: '1.5rem' }}>v{release.version}</h2>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{release.date}</span>
                        </div>
                        <h3 style={{ color: 'var(--primary)', marginBottom: '24px' }}>{release.title}</h3>

                        <ul style={{ paddingLeft: '20px', margin: 0 }}>
                            {release.changes.map((change, i) => (
                                <li key={i} style={{ marginBottom: '8px', color: 'var(--text-color)' }}>
                                    {change}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    );
}
