import React from 'react';
import { ShieldAlert, Activity, Mail, Languages, Lock, FileText } from 'lucide-react';
import '../components/Features.css';

const featuresList = [
    {
        icon: <ShieldAlert size={24} />,
        title: "AI-Based Toxic Content Detection",
        desc: "Uses advanced machine learning algorithms (DistilBERT/RoBERTa) to identify and flag cyberbullying, hate speech, and toxic comments in real-time with over 95% accuracy."
    },
    {
        icon: <Activity size={24} />,
        title: "Real-Time Monitoring",
        desc: "Continuously scans social interactions on connected platforms to ensure immediate detection of threats and harmful behavior."
    },
    {
        icon: <Mail size={24} />,
        title: "Automatic Email & Alert System",
        desc: "Instantly notifies parents and guardians via email when toxic content or potential threats are detected, including context and severity."
    },
    {
        icon: <Languages size={24} />,
        title: "Multilingual Support",
        desc: "Capable of processing and analyzing text in multiple languages including English, Hindi, and regional dialects to provide broad protection coverage."
    },
    {
        icon: <Lock size={24} />,
        title: "Secure Login & Dashboard",
        desc: "Enterprise-grade security using JWT authentication. Comprehensive dashboard for parents/admins to manage alerts, view history, and configure settings."
    },
    {
        icon: <FileText size={24} />,
        title: "Reports & Logs",
        desc: "Detailed historical logs and actionable PDF reports help users track incidents and patterns over time for evidence and analysis."
    }
];

export default function FeaturesPage() {
    return (
        <div className="container" style={{ padding: '80px 24px' }}>
            <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '16px' }}>Powerful Features</h1>
                <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', maxWidth: '700px', margin: '0 auto' }}>
                    Built with cutting-edge technology to provide comprehensive protection against digital threats.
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
