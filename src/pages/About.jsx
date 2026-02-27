import React from 'react';
import { Shield, Eye, Brain, Zap, Heart, Globe, ArrowRight, Sparkles, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import './About.css';

const values = [
    { icon: Shield, title: "Protection First", text: "Every child deserves a safe digital space" },
    { icon: Eye, title: "Always Watching", text: "24/7 vigilance against online threats" },
    { icon: Brain, title: "AI-Powered", text: "Intelligence that learns and adapts" },
    { icon: Zap, title: "Instant Action", text: "Real-time response when it matters" },
];

const team = [
    { 
        name: "Atharva Wagh", 
        role: "Integration and DevOps", 
        photo: "/assets/team/saqlain.png",
        linkedin: "https://www.linkedin.com/in/atharva-wagh-4053b0277"
    },
    { 
        name: "Saqlain Naik", 
        role: "AI/ML Engineer", 
        photo: "/assets/team/M. SAQLAIN NAIK.jpg",
        linkedin: "https://www.linkedin.com/in/muhammad-saqlain-naik-95547331b"
    },
    { 
        name: "Mohd Rafe", 
        role: "Frontend Dev", 
        photo: "/assets/team/atharva.png",
        linkedin: "https://www.linkedin.com/in/mohd-rafe-3a05b1322"
    },
    { 
        name: "Musayyab", 
        role: "Backend Dev", 
        photo: "/assets/team/musayyab.png",
        linkedin: "https://www.linkedin.com/in/musayyab-mulla-64b370350"
    },
];

const stats = [
    { value: "95%+", label: "Detection Accuracy" },
    { value: "<100ms", label: "Response Time" },
    { value: "6+", label: "Languages" },
    { value: "24/7", label: "Protection" },
];

const quotes = [
    "The best protection is the one you never notice.",
    "In a world of noise, we filter the harm.",
    "Because every child's innocence is worth defending.",
];

export default function AboutPage() {
    return (
        <div className="about-page">
            <section className="about-hero">
                <div className="about-hero-content">
                    <span className="about-badge"><Sparkles size={12} /> Our Mission</span>
                    <h1>Guarding Digital<br /><span className="gradient-text">Innocence</span></h1>
                    <p className="hero-tagline">We build intelligent systems that protect what matters most — your children's safety in the digital world.</p>
                </div>
                <div className="hero-visual">
                    <div className="owl-glow"></div>
                </div>
            </section>

            <section className="about-stats">
                {stats.map((stat, i) => (
                    <div key={i} className="stat-block">
                        <span className="stat-val">{stat.value}</span>
                        <span className="stat-lbl">{stat.label}</span>
                    </div>
                ))}
            </section>

            <section className="about-values">
                <div className="values-header">
                    <h2>What Drives Us</h2>
                    <p>Four pillars that define our commitment</p>
                </div>
                <div className="values-grid">
                    {values.map((v, i) => (
                        <div key={i} className="value-card">
                            <v.icon size={20} className="value-icon" />
                            <h3>{v.title}</h3>
                            <p>{v.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="about-quotes">
                {quotes.map((q, i) => (
                    <div key={i} className="quote-item">
                        <span className="quote-mark">"</span>
                        <p>{q}</p>
                    </div>
                ))}
            </section>

            <section className="about-story">
                <div className="story-content">
                    <span className="story-label">The Story</span>
                    <h2>Born from necessity,<br />built with purpose.</h2>
                    <p>Cyber Owl emerged from a simple observation: children are online earlier, threats are evolving faster, and traditional safeguards aren't keeping pace. We're changing that.</p>
                    <p className="story-highlight">This isn't just software. It's a shield.</p>
                </div>
                <div className="story-visual">
                    <div className="year-badge">
                        <span className="year">2025</span>
                        <span className="year-label">Founded</span>
                    </div>
                </div>
            </section>

            <section className="about-tech">
                <div className="tech-grid">
                    <div className="tech-item">
                        <span className="tech-label">AI Engine</span>
                        <span className="tech-name">DistilBERT</span>
                    </div>
                    <div className="tech-item">
                        <span className="tech-label">Backend</span>
                        <span className="tech-name">FastAPI</span>
                    </div>
                    <div className="tech-item">
                        <span className="tech-label">Frontend</span>
                        <span className="tech-name">React</span>
                    </div>
                    <div className="tech-item">
                        <span className="tech-label">Detection</span>
                        <span className="tech-name">Real-time NLP</span>
                    </div>
                </div>
            </section>

            <section className="about-team">
                <div className="team-header">
                    <Users size={20} className="team-icon" />
                    <h2>The Minds Behind</h2>
                    <p>Engineers building protection with purpose</p>
                </div>
                <div className="team-grid">
                    {team.map((member, i) => (
                        <div key={i} className="team-member">
                            <a 
                                href={member.linkedin} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="team-photo-link"
                            >
                                <img src={member.photo} alt={member.name} className="team-photo" />
                            </a>
                            <h3>{member.name}</h3>
                            <span className="team-role">{member.role}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section className="about-cta">
                <div className="cta-inner">
                    <Globe size={28} className="cta-icon" />
                    <h3>Join the movement</h3>
                    <p>Every download makes the internet safer for one more child.</p>
                    <Link to="/#download-section" className="cta-btn">
                        Get Started <ArrowRight size={16} />
                    </Link>
                </div>
            </section>

            <section className="about-footer-note">
                <Heart size={14} className="heart-icon" />
                <span>Final Year Engineering Project • 2025–2026</span>
            </section>
        </div>
    );
}