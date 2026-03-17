import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Download, Terminal, CheckCircle, Copy, Check, Monitor, Smartphone,
    ChevronRight, Shield, Zap, Clock, HelpCircle, ExternalLink,
    Cpu, HardDrive, Wifi, AlertCircle, Smartphone as AndroidIcon, Lock
} from 'lucide-react';
import './Installation.css';

export default function InstallationPage() {
    const navigate = useNavigate();
    const [activeOS, setActiveOS] = useState('windows');
    const [copiedIndex, setCopiedIndex] = useState(null);

    const copyToClipboard = (text, index) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    const osOptions = [
        { id: 'windows', label: 'Windows', icon: Monitor },
        { id: 'android', label: 'Android', icon: Smartphone }
    ];

    const requirements = {
        windows: [
            { icon: Cpu, label: 'Processor', value: 'Intel Core i3 / AMD Ryzen 3 or higher' },
            { icon: HardDrive, label: 'Storage', value: '500 MB available space' },
            { icon: Monitor, label: 'OS Version', value: 'Windows 10 (64-bit) or later' },
            { icon: Wifi, label: 'Network', value: 'Internet connection required' }
        ],
        android: [
            { icon: Cpu, label: 'Processor', value: 'Quad-core 1.8GHz or faster' },
            { icon: HardDrive, label: 'Storage', value: '100 MB available space' },
            { icon: Monitor, label: 'OS Version', value: 'Android 8.0 (Oreo) or later' },
            { icon: Wifi, label: 'Network', value: 'Internet connection required' }
        ]
    };

    const installSteps = {
        windows: [
            { step: 1, title: 'Password Protection', desc: 'The installer is password protected for security. Enter the provided installation password to proceed.', image: '/assets/installation/windows/step1.png' },
            { step: 2, title: 'Select Destination', desc: 'Choose where you want Cyber Owl to be installed. Default is C:\\Program Files\\Cyber Owl.', image: '/assets/installation/windows/step2.png' },
            { step: 3, title: 'Start Menu Folder', desc: 'Specify the name for the program shortcut in your Start Menu.', image: '/assets/installation/windows/step3.png' },
            { step: 4, title: 'Additional Tasks', desc: 'Optionally create a desktop shortcut for quick access to the protection dashboard.', image: '/assets/installation/windows/step4.png' },
            { step: 5, title: 'Ready to Install', desc: 'Review your installation settings and click "Install" to begin the process.', image: '/assets/installation/windows/step5.png' },
            { step: 6, title: 'Installing...', desc: 'Please wait while Cyber Owl files are being extracted and installed on your system.', image: '/assets/installation/windows/step6.png' },
            { step: 7, title: 'Finish Installation', desc: 'Installation complete! You can now launch Cyber Owl and start securing your system.', image: '/assets/installation/windows/step7.png' }
        ],
        android: [
            { step: 1, title: 'Download APK', desc: 'Download the latest .apk file from the download section', cmd: null },
            { step: 2, title: 'Enable Unknown Sources', desc: 'Go to Settings > Security and enable "Unknown Sources" or "Install Unknown Apps"', cmd: null },
            { step: 3, title: 'Install App', desc: 'Open the downloaded APK and tap "Install"', cmd: null },
            { step: 4, title: 'Grant Permissions', desc: 'Open Cyber Owl and grant necessary permissions for protection', cmd: null }
        ]
    };

    const quickTips = [
        { icon: Shield, title: 'Keep Updated', desc: 'Enable auto-updates for latest protection' },
        { icon: Zap, title: 'Quick Scan', desc: 'Run a scan immediately after installation' },
        { icon: Clock, title: 'Schedule Scans', desc: 'Set up automated daily or weekly scans' }
    ];

    const faqs = [
        { q: 'How much disk space is required?', a: 'Cyber Owl requires approximately 500MB of free disk space.' },
        { q: 'Does it slow down my computer?', a: 'No, Cyber Owl is optimized for minimal resource usage and runs silently in the background.' },
        { q: 'Can I use it alongside other antivirus?', a: 'Yes, Cyber Owl is designed to complement existing security software.' },
        { q: 'Is my data sent to the cloud?', a: 'All scans are performed locally. Only threat signatures are synced for updates.' }
    ];

    return (
        <div className="installation-page">
            <section className="install-hero">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="install-hero-content"
                >
                    <div className="install-badge">
                        <Terminal size={14} />
                        <span>Installation Guide</span>
                    </div>
                    <h1>Get Started in Minutes</h1>
                    <p>Follow our simple installation process to protect your system with Cyber Owl</p>
                </motion.div>
            </section>

            <div className="container install-container">
                <div className="os-selector">
                    {osOptions.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            onClick={() => setActiveOS(id)}
                            className={`os-btn ${activeOS === id ? 'active' : ''}`}
                        >
                            <Icon size={18} />
                            <span>{label}</span>
                        </button>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeOS}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="install-grid">
                            <div className="install-main">
                                <div className="install-section">
                                    <h2 className="section-title">
                                        <span className="title-icon"><CheckCircle size={18} /></span>
                                        System Requirements
                                    </h2>
                                    <div className="requirements-grid">
                                        {requirements[activeOS].map((req, i) => (
                                            <div key={i} className="requirement-item">
                                                <div className="req-icon">
                                                    <req.icon size={16} />
                                                </div>
                                                <div className="req-content">
                                                    <span className="req-label">{req.label}</span>
                                                    <span className="req-value">{req.value}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="install-section readiness-section">
                                    <div className="readiness-content">
                                        <div className="readiness-text">
                                            <h2 className="section-title">
                                                <span className="title-icon"><Shield size={18} /></span>
                                                Installation Readiness
                                            </h2>
                                            <p className="readiness-p">You're just a few steps away from complete system protection. Here is what to expect during the installation process:</p>
                                            <ul className="readiness-list">
                                                <li><span>1.</span> Automated system compatibility check</li>
                                                <li><span>2.</span> Secure extraction of threat signatures</li>
                                                <li><span>3.</span> Real-time shield activation</li>
                                                <li><span>4.</span> Optional desktop dashboard shortcut</li>
                                            </ul>
                                            <div className="privacy-badge">
                                                <Lock size={14} />
                                                <span>Privacy Promise: Your data stays on your device.</span>
                                            </div>
                                        </div>
                                        <div className="readiness-visual">
                                            <img src="/assets/installation/security_illustration.png" alt="Security Illustration" className="readiness-img" />
                                            <div className="visual-glow"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="install-sidebar">
                                <div className="sidebar-card download-card">
                                    <h3>Quick Download</h3>
                                    <p>Latest stable version</p>
                                    <div className="version-info">
                                        <span className="version">v1.0.0</span>
                                        <span className="size">~145 MB</span>
                                    </div>
                                    <button
                                        className="download-btn"
                                        onClick={() => navigate('/#download-section')}
                                    >
                                        <Download size={18} />
                                        Download for {osOptions.find(o => o.id === activeOS)?.label}
                                    </button>
                                </div>

                                <div className="sidebar-card tips-card">
                                    <h3>Quick Tips</h3>
                                    <div className="tips-list">
                                        {quickTips.map((tip, i) => (
                                            <div key={i} className="tip-item">
                                                <tip.icon size={16} />
                                                <div>
                                                    <strong>{tip.title}</strong>
                                                    <span>{tip.desc}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="sidebar-card help-card">
                                    <HelpCircle size={20} />
                                    <div>
                                        <h4>Need Help?</h4>
                                        <p>Check our documentation or contact support</p>
                                    </div>
                                    <a href="/docs" className="help-link">
                                        View Docs <ExternalLink size={14} />
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="install-section full-width-steps">
                            <h2 className="section-title">
                                <span className="title-icon"><Download size={18} /></span>
                                Installation Steps
                            </h2>
                            <div className="steps-list">
                                {installSteps[activeOS].map((step, i) => (
                                    <div key={i} className="step-item">
                                        <div className="step-number">{step.step}</div>
                                        <div className="step-content">
                                            <h3>{step.title}</h3>
                                            <p>{step.desc}</p>
                                            {step.image && (
                                                <div className="step-image-container">
                                                    <img src={step.image} alt={step.title} className="step-screenshot" />
                                                </div>
                                            )}
                                            {step.cmd && (
                                                <div className="code-block">
                                                    <code>{step.cmd}</code>
                                                    <button
                                                        className="copy-btn"
                                                        onClick={() => copyToClipboard(step.cmd, i)}
                                                    >
                                                        {copiedIndex === i ? <Check size={14} /> : <Copy size={14} />}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                        {i < installSteps[activeOS].length - 1 && <div className="step-line" />}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="faq-section">
                            <h2 className="section-title">
                                <span className="title-icon"><AlertCircle size={18} /></span>
                                Frequently Asked Questions
                            </h2>
                            <div className="faq-grid">
                                {faqs.map((faq, i) => (
                                    <div key={i} className="faq-item">
                                        <h4>{faq.q}</h4>
                                        <p>{faq.a}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
