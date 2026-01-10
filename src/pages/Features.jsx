import React from 'react';
import { ShieldAlert, Activity, Mail, Languages, Lock, FileText } from 'lucide-react';
import '../components/Features.css';
import { useLanguage } from '../context/LanguageContext';

export default function FeaturesPage() {
    const { t } = useLanguage();

    const featuresList = [
        {
            icon: <ShieldAlert size={24} />,
            title: t("features.f1.title"),
            desc: t("features.f1.desc")
        },
        {
            icon: <Activity size={24} />,
            title: t("features.f2.title"),
            desc: t("features.f2.desc")
        },
        {
            icon: <Mail size={24} />,
            title: t("features.f3.title"),
            desc: t("features.f3.desc")
        },
        {
            icon: <Languages size={24} />,
            title: t("features.f4.title"),
            desc: t("features.f4.desc")
        },
        {
            icon: <Lock size={24} />,
            title: t("features.f5.title"),
            desc: t("features.f5.desc")
        },
        {
            icon: <FileText size={24} />,
            title: t("features.f6.title"),
            desc: t("features.f6.desc")
        }
    ];

    return (
        <div className="container" style={{ padding: '80px 24px' }}>
            <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '16px' }}>{t("features.title")}</h1>
                <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', maxWidth: '700px', margin: '0 auto' }}>
                    {t("features.subtitle")}
                </p>
            </div>

            <div className="features-grid">
                {featuresList.map((feature, index) => (
                    <div key={index} className="feature-card">
                        <div className="feature-icon">{feature.icon}</div>
                        <h3 className="feature-title">{feature.title}</h3>
                        <p className="feature-desc">{feature.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
