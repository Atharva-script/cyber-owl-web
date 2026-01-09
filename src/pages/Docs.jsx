import React, { useEffect, useRef, useState } from 'react';
import './Docs.css';
import { ChevronRight } from 'lucide-react';

const sections = [
    { id: 'intro', title: 'Introduction' },
    { id: 'problem', title: 'Problem Statement' },
    { id: 'architecture', title: 'System Architecture' },
    { id: 'workflow', title: 'Workflow' },
    { id: 'features', title: 'Features' },
    { id: 'installation', title: 'Installation Process' },
    { id: 'technologies', title: 'Technologies Used' },
    { id: 'screenshots', title: 'Screenshots' },
];

export default function Docs() {
    const [activeSection, setActiveSection] = useState('intro');
    const activeSectionRef = useRef(activeSection);
    const sectionOffsetsRef = useRef([]);

    useEffect(() => {
        activeSectionRef.current = activeSection;
    }, [activeSection]);

    const scrollToSection = (id) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
            setActiveSection(id);
        }
    };

    // Scroll spy (optimized to avoid scroll jank)
    useEffect(() => {
        const offsetPx = 200;

        const computeOffsets = () => {
            sectionOffsetsRef.current = sections
                .map((section) => {
                    const element = document.getElementById(section.id);
                    if (!element) return null;
                    return { id: section.id, top: element.offsetTop };
                })
                .filter(Boolean);
        };

        let ticking = false;
        const onScroll = () => {
            if (ticking) return;
            ticking = true;

            window.requestAnimationFrame(() => {
                const scrollPosition = window.scrollY + offsetPx;
                const offsets = sectionOffsetsRef.current;

                let nextActive = offsets.length ? offsets[0].id : 'intro';
                for (let i = 0; i < offsets.length; i += 1) {
                    if (offsets[i].top <= scrollPosition) {
                        nextActive = offsets[i].id;
                    } else {
                        break;
                    }
                }

                if (nextActive && nextActive !== activeSectionRef.current) {
                    setActiveSection(nextActive);
                }

                ticking = false;
            });
        };

        computeOffsets();
        onScroll();

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', computeOffsets);
        window.addEventListener('load', computeOffsets);

        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', computeOffsets);
            window.removeEventListener('load', computeOffsets);
        };
    }, []);

    return (
        <div className="docs-container">
            <aside className="docs-sidebar">
                <h3 style={{ paddingBottom: '16px', borderBottom: '1px solid var(--border-color)', marginBottom: '16px' }}>Documentation</h3>
                <nav>
                    {sections.map(section => (
                        <a
                            key={section.id}
                            className={`docs-nav-item ${activeSection === section.id ? 'active' : ''}`}
                            onClick={() => scrollToSection(section.id)}
                        >
                            {section.title}
                        </a>
                    ))}
                </nav>
            </aside>

            <div className="docs-content">
                <section id="intro" className="docs-section">
                    <h1 className="docs-h1">Introduction</h1>
                    <p className="docs-p">
                        Cybew Owl is an advanced automated system designed to detect and mitigate online toxicity. With the rise of social media, cyberbullying has become a critical issue affecting mental health globally. Cyber Owl leverages state-of-the-art Artificial Intelligence to identifying harmful content in real-time.
                    </p>
                </section>

                <section id="problem" className="docs-section">
                    <h2 className="docs-h2">Problem Statement</h2>
                    <p className="docs-p">
                        Traditional content moderation is manual, slow, and prone to human error. Cyberbullying often goes unnoticed until significant damage is done. Cyber Owl addresses this by providing an automated, scalable solution that monitors interactions 24/7.
                    </p>
                </section>

                <section id="architecture" className="docs-section">
                    <h2 className="docs-h2">System Architecture</h2>
                    <p className="docs-p">
                        The system follows a microservices architecture with a Python/FastAPI backend for ML processing and a React frontend for the dashboard.
                    </p>
                    <div style={{ padding: '20px', backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', textAlign: 'center' }}>
                        [System Architecture Diagram Placeholder]
                    </div>
                </section>

                <section id="workflow" className="docs-section">
                    <h2 className="docs-h2">Workflow</h2>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {['User posts comment', 'System intercepts text', 'AI Model analyzes sentiment/toxicity', 'Score calculated', 'Action taken (Flag/Block/Alert)'].map((step, i) => (
                            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', color: 'var(--text-secondary)' }}>
                                <ChevronRight size={16} color="var(--primary)" />
                                {step}
                            </li>
                        ))}
                    </ul>

                    <div style={{
                        marginTop: '24px',
                        padding: '20px',
                        backgroundColor: 'var(--surface-color)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '12px'
                    }}>
                        <img
                            src="/assets/WhatsApp%20Image%202026-01-08%20at%2010.08.42%20PM.jpeg"
                            alt="Cyber Owl detection workflow diagram"
                            loading="lazy"
                            style={{
                                width: '100%',
                                height: 'auto',
                                display: 'block',
                                borderRadius: '8px',
                                border: '1px solid var(--border-color)'
                            }}
                        />
                        <div style={{ marginTop: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                            Detection pipeline overview (Audio → Speech → Fast/ML/BERT checks → Alert).
                        </div>
                    </div>
                </section>

                <section id="features" className="docs-section">
                    <h2 className="docs-h2">Features</h2>
                    <p className="docs-p">
                        <strong>Toxic Content Detection:</strong> High-accuracy classification of insults, threats, and hate speech.<br />
                        <strong>Multi-lingual:</strong> Supports English, Spanish, and French.<br />
                        <strong>Reporting:</strong> PDF generation for incindent reports.
                    </p>
                </section>

                <section id="installation" className="docs-section">
                    <h2 className="docs-h2">Installation Process</h2>
                    <p className="docs-p">Follow these steps to set up Cyber Owl locally:</p>

                    <div className="code-block">
                        <div style={{ color: '#5c6370', marginBottom: '8px' }}># Clone the repository</div>
                        git clone https://github.com/cyber-owl/project.git
                        <br /><br />
                        <div style={{ color: '#5c6370', marginBottom: '8px' }}># Install Python dependencies</div>
                        cd backend
                        <br />
                        pip install -r requirements.txt
                        <br /><br />
                        <div style={{ color: '#5c6370', marginBottom: '8px' }}># Install Frontend dependencies</div>
                        cd ../frontend
                        <br />
                        npm install
                    </div>
                </section>

                <section id="technologies" className="docs-section">
                    <h2 className="docs-h2">Technologies Used</h2>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        {['React', 'Python', 'TensorFlow', 'FastAPI', 'PostgreSQL', 'Docker'].map(tech => (
                            <span key={tech} style={{ padding: '6px 16px', backgroundColor: 'var(--surface-color)', borderRadius: '20px', border: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                                {tech}
                            </span>
                        ))}
                    </div>
                </section>

                <section id="screenshots" className="docs-section">
                    <h2 className="docs-h2">Screenshots</h2>
                    <img src="/assets/dashboard.png" alt="Dashboard" style={{ width: '100%', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                </section>
            </div>
        </div>
    );
}
