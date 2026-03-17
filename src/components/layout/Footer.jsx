import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Twitter, Mail, MapPin, Phone, Send } from 'lucide-react';
import './Footer.css';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-main">
                    <div className="footer-brand">
                        <span className="footer-logo">Cyber Owl</span>
                        <p className="footer-tagline">AI-powered security monitoring for modern applications.</p>
                        <div className="footer-social">
                            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="social-link">
                                <Github size={14} />
                            </a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-link">
                                <Twitter size={14} />
                            </a>
                            <a href="mailto:contact@cyberowl.com" className="social-link">
                                <Mail size={14} />
                            </a>
                        </div>
                    </div>

                    <div className="footer-links-grid">
                        <div className="footer-col">
                            <h4>Product</h4>
                            <Link to="/features" className="footer-link">Features</Link>
                            <Link to="/installation" className="footer-link">Installation</Link>
                            <Link to="/docs" className="footer-link">Documentation</Link>
                        </div>
                        <div className="footer-col">
                            <h4>Company</h4>
                            <Link to="/about" className="footer-link">About</Link>
                            <Link to="/privacy" className="footer-link">Privacy</Link>
                        
                        </div>
                        <div className="footer-col">
                            <h4>Contact</h4>
                            <div className="contact-items">
                                <a href="mailto:cyberowl19@gmail.com" className="footer-contact-link">
                                    <Mail size={14} />
                                    <span>cyberowl19@gmail.com</span>
                                </a>
                                <a href="mailto:business@cyberowl.com" className="footer-contact-link">
                                    <Send size={14} />
                                    <span>business@cyberowl.com</span>
                                </a>
                                <div className="footer-contact-link">
                                    <MapPin size={14} />
                                    <span>Panvel, Maharashtra, IN</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="footer-bottom">
                    <span className="footer-copy">&copy; {currentYear} Cyber Owl. All rights reserved.</span>
                    <span className="footer-project-tag">Final Year Engineering Project</span>
                </div>
            </div>
        </footer>
    );
}