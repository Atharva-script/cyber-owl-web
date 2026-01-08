import React from 'react';
import { ShieldAlert, Activity, Mail, Languages, Lock, FileText } from 'lucide-react';
import './Features.css';

const features = [
    {
        icon: <ShieldAlert size={24} />,
        title: "AI-Based Toxic Content Detection",
        desc: "Uses advanced machine learning algorithms to identify and flag cyberbullying, hate speech, and toxic comments in real-time."
    },
    {
        icon: <Activity size={24} />,
        title: "Real-Time Monitoring",
        desc: "Continuously scans social interactions to ensure immediate detection of threats and harmful behavior."
    },
    {
        icon: <Mail size={24} />,
        title: "Automatic Email & Alert System",
        desc: "Instantly notifies parents and guardians via email when toxic content or potential threats are detected."
    },
    {
        icon: <Languages size={24} />,
        title: "Multilingual Support",
        desc: "Capable of processing and analyzing text in multiple languages to provide broad protection coverage."
    },
    {
        icon: <Lock size={24} />,
        title: "Secure Login & Dashboard",
        desc: "Enterprise-grade security for user data with a comprehensive dashboard for managing alerts and settings."
    },
    {
        icon: <FileText size={24} />,
        title: "Reports & Logs",
        desc: "Detailed historical logs and actionable reports help users track incidents and patterns over time."
    }
];

export default function Features() {
    return (
        <section id="features" className="features-section">
            <div className="container">
                <h2 className="section-title">Key Features</h2>
                <div className="features-grid">
                    {features.map((feature, index) => (
                        <div key={index} className="feature-card">
                            <div className="feature-icon">{feature.icon}</div>
                            <h3 className="feature-title">{feature.title}</h3>
                            <p className="feature-desc">{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
