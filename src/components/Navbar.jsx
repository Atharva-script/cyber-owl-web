import React, { createContext, useContext, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, Menu, X, User, LogOut } from 'lucide-react';
import appLogo from '../assets/applogo.svg';
import './Navbar.css';

export default function Navbar() {
    const { theme, toggleTheme } = useTheme();
    const { user, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);
    const location = useLocation();

    const isActive = (path) => location.pathname === path ? 'active' : '';

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="logo-section">
                    <img src={appLogo} alt="Cyber Owl Logo" className="logo-img" />
                    <span>Cyber Owl</span>
                </Link>

                {/* Desktop Links */}
                <div className="nav-links">
                    <Link to="/" className={`nav-link ${isActive('/')}`}>Home</Link>
                    <Link to="/docs" className={`nav-link ${isActive('/docs')}`}>Documentation</Link>
                    <Link to="/features" className={`nav-link ${isActive('/features')}`}>Features</Link>
                    <Link to="/installation" className={`nav-link ${isActive('/installation')}`}>Installation</Link>
                    <Link to="/about" className={`nav-link ${isActive('/about')}`}>About</Link>
                </div>

                <div className="nav-actions">
                    <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle theme">
                        {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                    </button>

                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-color)' }}>
                                {user.avatar ? (
                                    <img src={user.avatar} alt="Avatar" style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--border-color)' }} />
                                ) : (
                                    <div style={{ padding: '6px', background: 'var(--bg-secondary)', borderRadius: '50%' }}>
                                        <User size={20} />
                                    </div>
                                )}
                                <span className="desktop-only" style={{ fontSize: '0.9rem', fontWeight: 500 }}>{user.name}</span>
                            </div>
                            <button
                                onClick={logout}
                                className="btn btn-secondary"
                                style={{ padding: '8px', border: 'none', color: 'var(--text-secondary)' }}
                                title="Log out"
                            >
                                <LogOut size={20} />
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <Link to="/login" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem', textDecoration: 'none', border: 'none' }}>
                                Log in
                            </Link>
                            <Link to="/signup" className="btn btn-primary" style={{ padding: '8px 20px', fontSize: '0.9rem', textDecoration: 'none' }}>
                                Sign up
                            </Link>
                        </div>
                    )}

                    <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                        {isMenuOpen ? <X /> : <Menu />}
                    </button>
                </div>
            </div>
        </nav>
    );
}
