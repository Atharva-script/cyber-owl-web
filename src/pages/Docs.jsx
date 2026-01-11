import React, { useEffect, useRef, useState } from 'react';
import './Docs.css';
import { ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Docs() {
    const { t } = useLanguage();
    const [activeSection, setActiveSection] = useState('intro');
    const activeSectionRef = useRef(activeSection);
    const sectionOffsetsRef = useRef([]);

    const sections = [
        { id: 'intro', title: t('docs.nav.intro') },
        { id: 'problem', title: t('docs.nav.problem') },
        { id: 'architecture', title: t('docs.nav.arch') },
        { id: 'workflow', title: t('docs.nav.workflow') },
        { id: 'features', title: t('docs.nav.features') },
        { id: 'installation', title: t('docs.nav.install') },
        { id: 'technologies', title: t('docs.nav.tech') },
        { id: 'screenshots', title: t('docs.nav.screens') },
    ];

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
                <h3 style={{ paddingBottom: '16px', borderBottom: '1px solid var(--border-color)', marginBottom: '16px' }}>{t('navbar.docs')}</h3>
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
                    <h1 className="docs-h1">{t('docs.intro.title')}</h1>
                    <p className="docs-p">
                        {t('docs.intro.content')}
                    </p>
                </section>

                <section id="problem" className="docs-section">
                    <h2 className="docs-h2">{t('docs.prob.title')}</h2>
                    <p className="docs-p">
                        {t('docs.prob.content')}
                    </p>
                </section>

                <section id="architecture" className="docs-section">
                    <h2 className="docs-h2">{t('docs.arch.title')}</h2>
                    <p className="docs-p">
                        {t('docs.arch.content')}
                    </p>
                    <div style={{ padding: '20px', backgroundColor: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', textAlign: 'center' }}>
                        [System Architecture Diagram Placeholder]
                    </div>
                </section>

                <section id="workflow" className="docs-section">
                    <h2 className="docs-h2">{t('docs.work.title')}</h2>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {[
                            t('docs.work.step1'),
                            t('docs.work.step2'),
                            t('docs.work.step3'),
                            t('docs.work.step4'),
                            t('docs.work.step5')
                        ].map((step, i) => (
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
                    <h2 className="docs-h2">{t('docs.feat.title')}</h2>
                    <p className="docs-p">
                        {t('docs.feat.content')}
                    </p>
                </section>

                <section id="installation" className="docs-section">
                    <h2 className="docs-h2">{t('docs.inst.title')}</h2>
                    <p className="docs-p">{t('docs.inst.content')}</p>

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
                    <h2 className="docs-h2">{t('docs.tech.title')}</h2>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        {['React', 'Python', 'TensorFlow', 'FastAPI', 'PostgreSQL', 'Docker'].map(tech => (
                            <span key={tech} style={{ padding: '6px 16px', backgroundColor: 'var(--surface-color)', borderRadius: '20px', border: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                                {tech}
                            </span>
                        ))}
                    </div>
                </section>

                <section id="screenshots" className="docs-section">
                    <h2 className="docs-h2">{t('docs.screen.title')}</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '32px' }}>
                        {[
                            { src: '-2.jpg', title: 'Cyber Owl Interface' },
                            { src: '1.png', title: 'Main Login System' },
                            { src: '-1.png', title: 'Dashboard Overview' },
                            { src: '2.png', title: 'Analysis Result' },
                            { src: '3.png', title: 'Detailed Report' },
                            { src: '4.png', title: 'Threat Monitor' },
                            { src: '5.png', title: 'User Management' },
                            { src: '6.png', title: 'Settings' },
                            { src: '7.png', title: 'Logs' },
                            { src: '8.png', title: 'System Health' },
                            { src: '9.png', title: 'Security Alerts' }
                        ].map((item, index) => (
                            <div key={index} style={{
                                borderRadius: '12px',
                                border: '1px solid var(--border-color)',
                                background: 'var(--surface-color)',
                                overflow: 'hidden',
                                transition: 'transform 0.2s',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
                            }}
                                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <div style={{ overflow: 'hidden', aspectRatio: '16/9' }}>
                                    <img
                                        src={`/assets/screenshots/${item.src}`}
                                        alt={item.title}
                                        loading="lazy"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                            display: 'block',
                                            transition: 'transform 0.5s ease'
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                                        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                    />
                                </div>
                                <div style={{ padding: '16px', textAlign: 'center' }}>
                                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 500 }}>{item.title}</h3>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
