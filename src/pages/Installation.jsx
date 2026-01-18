import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Download, Terminal, CheckCircle, Copy, Check, Monitor, Apple,
    ChevronRight, Shield, Zap, Clock, HelpCircle, ExternalLink,
    Cpu, HardDrive, Wifi, AlertCircle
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
        { id: 'macos', label: 'macOS', icon: Apple },
        { id: 'linux', label: 'Linux', icon: Terminal }
    ];

    const requirements = {
        windows: [
            { icon: Cpu, label: 'Processor', value: 'Intel Core i3 / AMD Ryzen 3 or higher' },
            { icon: HardDrive, label: 'Storage', value: '500 MB available space' },
            { icon: Monitor, label: 'OS Version', value: 'Windows 10 (64-bit) or later' },
            { icon: Wifi, label: 'Network', value: 'Internet connection required' }
        ],
        macos: [
            { icon: Cpu, label: 'Processor', value: 'Apple M1 / Intel Core i5 or higher' },
            { icon: HardDrive, label: 'Storage', value: '450 MB available space' },
            { icon: Monitor, label: 'OS Version', value: 'macOS 11 Big Sur or later' },
            { icon: Wifi, label: 'Network', value: 'Internet connection required' }
        ],
        linux: [
            { icon: Cpu, label: 'Processor', value: 'x64 processor, 2GHz or faster' },
            { icon: HardDrive, label: 'Storage', value: '400 MB available space' },
            { icon: Monitor, label: 'OS Version', value: 'Ubuntu 20.04+ / Fedora 34+' },
            { icon: Wifi, label: 'Network', value: 'Internet connection required' }
        ]
    };

    const installSteps = {
        windows: [
            { step: 1, title: 'Download Installer', desc: 'Download the latest .exe installer from the download section', cmd: null },
            { step: 2, title: 'Run Installer', desc: 'Double-click CyberOwl-Setup.exe and follow the wizard', cmd: null },
            { step: 3, title: 'Grant Permissions', desc: 'Allow admin access when prompted for system protection', cmd: null },
            { step: 4, title: 'Launch & Configure', desc: 'Open Cyber Owl and complete the initial setup', cmd: null }
        ],
        macos: [
            { step: 1, title: 'Download DMG', desc: 'Download the latest .dmg file from downloads', cmd: null },
            { step: 2, title: 'Open DMG', desc: 'Double-click the downloaded file to mount it', cmd: null },
            { step: 3, title: 'Install App', desc: 'Drag Cyber Owl to your Applications folder', cmd: 'sudo xattr -rd com.apple.quarantine /Applications/CyberOwl.app' },
            { step: 4, title: 'System Permissions', desc: 'Grant Full Disk Access in System Preferences > Security', cmd: null }
        ],
        linux: [
            { step: 1, title: 'Download Package', desc: 'Get the .deb or .rpm package for your distro', cmd: null },
            { step: 2, title: 'Install Package', desc: 'Install using your package manager', cmd: 'sudo dpkg -i cyberowl_1.0.0_amd64.deb' },
            { step: 3, title: 'Fix Dependencies', desc: 'Resolve any missing dependencies', cmd: 'sudo apt-get install -f' },
            { step: 4, title: 'Start Service', desc: 'Enable and start the Cyber Owl service', cmd: 'sudo systemctl enable --now cyberowl' }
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

                                <div className="install-section">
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
