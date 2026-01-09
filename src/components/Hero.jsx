import React from 'react';
import { motion } from 'framer-motion';
import { Download, ArrowRight, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Hero.css';

export default function Hero() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const scrollToDownload = () => {
        if (!user) {
            navigate('/login', { state: { redirectTo: '/#download-section' } });
            return;
        }
        document.getElementById('download-section')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section className="hero-section" style={{
            background: 'var(--bg-color)',
            color: 'var(--text-color)',
            padding: '80px 0 60px',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <div className="container" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '40px', alignItems: 'center' }}>

                {/* Text Content */}
                <div className="hero-content" style={{ textAlign: 'left', maxWidth: '100%' }}>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h1 style={{
                            fontSize: '3.5rem',
                            lineHeight: '1.1',
                            fontWeight: '700',
                            marginBottom: '24px',
                            color: 'var(--text-color)'
                        }}>
                            Cyber Owl
                        </h1>

                        <p style={{
                            fontSize: '1.5rem',
                            color: 'var(--text-secondary)',
                            marginBottom: '32px',
                            fontWeight: '400',
                            lineHeight: '1.4'
                        }}>
                            The official AI-powered system for detecting online toxicity and ensuring digital safety.
                        </p>

                        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                            <button onClick={scrollToDownload} className="btn btn-accent" style={{ height: '56px', padding: '0 32px', borderRadius: '28px', fontSize: '1.1rem' }}>
                                Download Cyber Owl 1.0
                            </button>

                            <button className="btn" style={{
                                height: '56px',
                                padding: '0 24px',
                                borderRadius: '28px',
                                fontSize: '1.1rem',
                                color: 'var(--primary)',
                                background: 'transparent',
                                border: '1px solid var(--border-color)'
                            }}>
                                Read release notes
                            </button>
                        </div>
                    </motion.div>
                </div>

                {/* Hero Image */}
                <motion.div
                    className="hero-image"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    style={{ position: 'relative' }}
                >
                    <img
                        src="/assets/dashboard.png"
                        alt="Cyber Owl Dashboard"
                        style={{
                            width: '110%',
                            borderRadius: '12px',
                            boxShadow: '0 24px 48px rgba(0,0,0,0.2)',
                            border: '1px solid var(--border-color)'
                        }}
                    />
                </motion.div>
            </div>
        </section>
    );
}
