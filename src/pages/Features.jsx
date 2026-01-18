import React, { useState } from 'react';
import {
    ShieldAlert, Activity, Mail, Languages, Lock, FileText, ArrowRight,
    Sparkles, Zap, Eye, Bell, Database, Cloud, Cpu, CheckCircle2,
    Monitor, Smartphone, Globe, TrendingUp, Users, Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import './Features.css';

export default function FeaturesPage() {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [activeCategory, setActiveCategory] = useState('all');

    const categories = [
        { id: 'all', label: 'All Features' },
        { id: 'security', label: 'Security' },
        { id: 'monitoring', label: 'Monitoring' },
        { id: 'privacy', label: 'Privacy' }
    ];

    const featuresList = [
        { icon: ShieldAlert, title: t("features.f1.title"), desc: t("features.f1.desc"), category: 'security', highlight: true },
        { icon: Activity, title: t("features.f2.title"), desc: t("features.f2.desc"), category: 'monitoring' },
        { icon: Mail, title: t("features.f3.title"), desc: t("features.f3.desc"), category: 'privacy' },
        { icon: Languages, title: t("features.f4.title"), desc: t("features.f4.desc"), category: 'privacy' },
        { icon: Lock, title: t("features.f5.title"), desc: t("features.f5.desc"), category: 'security' },
        { icon: FileText, title: t("features.f6.title"), desc: t("features.f6.desc"), category: 'monitoring' },
        { icon: Eye, title: 'Real-time Scanning', desc: 'Continuous background monitoring that instantly detects and neutralizes threats.', category: 'security' },
        { icon: Bell, title: 'Smart Alerts', desc: 'Intelligent notifications that keep you informed without overwhelming you.', category: 'monitoring' },
        { icon: Database, title: 'Secure Vault', desc: 'Encrypted storage for your sensitive documents and passwords.', category: 'privacy' }
    ];

    const filteredFeatures = activeCategory === 'all'
        ? featuresList
        : featuresList.filter(f => f.category === activeCategory);

    const stats = [
        { value: '99.9%', label: 'Threat Detection', icon: ShieldAlert },
        { value: '<1ms', label: 'Response Time', icon: Zap },
        { value: '50M+', label: 'Threats Blocked', icon: Activity },
        { value: '24/7', label: 'Protection', icon: Clock }
    ];

    const capabilities = [
        { icon: Monitor, title: 'Desktop', desc: 'Full protection for Windows, macOS, and Linux' },
        { icon: Smartphone, title: 'Mobile', desc: 'Companion app for iOS and Android devices' },
        { icon: Globe, title: 'Browser', desc: 'Extension for Chrome, Firefox, and Edge' },
        { icon: Cloud, title: 'Cloud Sync', desc: 'Seamless protection across all your devices' }
    ];

    const comparison = [
        { feature: 'Real-time Protection', cyberOwl: true, others: true },
        { feature: 'AI-Powered Detection', cyberOwl: true, others: false },
        { feature: 'Zero-Day Threat Defense', cyberOwl: true, others: false },
        { feature: 'Privacy Scanner', cyberOwl: true, others: true },
        { feature: 'Multi-language Support', cyberOwl: true, others: false },
        { feature: 'Low System Impact', cyberOwl: true, others: false }
    ];

    return (
        <div className="features-page">
            <section className="features-hero">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="features-hero-content"
                >
                    <div className="features-badge">
                        <Sparkles size={14} />
                        <span>Powerful Protection</span>
                    </div>
                    <h1>{t("features.title")}</h1>
                    <p>{t("features.subtitle")}</p>
                </motion.div>
            </section>

            <section className="stats-section">
                <div className="container">
                    <div className="stats-grid">
                        {stats.map((stat, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="stat-item"
                            >
                                <stat.icon size={20} className="stat-icon" />
                                <span className="stat-value">{stat.value}</span>
                                <span className="stat-label">{stat.label}</span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="container features-main">
                <div className="section-header">
                    <h2>Core Features</h2>
                    <div className="category-tabs">
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setActiveCategory(cat.id)}
                                className={`category-tab ${activeCategory === cat.id ? 'active' : ''}`}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeCategory}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="features-grid"
                    >
                        {filteredFeatures.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    whileHover={{ y: -4 }}
                                    transition={{ delay: index * 0.05 }}
                                    className={`feature-card ${feature.highlight ? 'feature-highlight' : ''}`}
                                >
                                    <div className="feature-card-header">
                                        <div className="feature-icon">
                                            <Icon size={18} strokeWidth={1.5} />
                                        </div>
                                        <span className="feature-category">{feature.category}</span>
                                    </div>
                                    <h3 className="feature-title">{feature.title}</h3>
                                    <p className="feature-desc">{feature.desc}</p>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </AnimatePresence>
            </section>

            <section className="capabilities-section">
                <div className="container">
                    <div className="capabilities-header">
                        <h2>Available Everywhere</h2>
                        <p>Protection that follows you across all your devices</p>
                    </div>
                    <div className="capabilities-grid">
                        {capabilities.map((cap, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="capability-card"
                            >
                                <cap.icon size={24} />
                                <h3>{cap.title}</h3>
                                <p>{cap.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="comparison-section">
                <div className="container">
                    <div className="comparison-header">
                        <h2>Why Choose Cyber Owl?</h2>
                        <p>See how we compare to traditional antivirus solutions</p>
                    </div>
                    <div className="comparison-table">
                        <div className="comparison-head">
                            <div className="comparison-feature">Feature</div>
                            <div className="comparison-col cyber-owl-col">
                                <Award size={16} />
                                Cyber Owl
                            </div>
                            <div className="comparison-col others-col">Others</div>
                        </div>
                        {comparison.map((row, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -10 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.05 }}
                                className="comparison-row"
                            >
                                <div className="comparison-feature">{row.feature}</div>
                                <div className="comparison-col cyber-owl-col">
                                    {row.cyberOwl ? <CheckCircle2 size={18} className="check-yes" /> : <span className="check-no">—</span>}
                                </div>
                                <div className="comparison-col others-col">
                                    {row.others ? <CheckCircle2 size={18} className="check-partial" /> : <span className="check-no">—</span>}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="cta-section">
                <div className="container">
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="cta-content"
                    >
                        <div className="cta-text">
                            <h2>Ready to get started?</h2>
                            <p>Download Cyber Owl and protect your digital life today.</p>
                        </div>
                        <div className="cta-actions">
                            <button onClick={() => navigate('/#download-section')} className="cta-btn primary">
                                Download Now <ArrowRight size={16} />
                            </button>
                            <button onClick={() => navigate('/installation')} className="cta-btn secondary">
                                View Installation Guide
                            </button>
                        </div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
}

function Clock({ size, className }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
        </svg>
    );
}
