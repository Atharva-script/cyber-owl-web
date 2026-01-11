import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Sun, Moon, Menu, X, User, LogOut, Settings, UserPlus, ChevronRight, Globe, Check, LayoutDashboard } from 'lucide-react';
import appLogo from '../../assets/applogo.svg';
import './Navbar.css';

export default function Navbar() {
    const { theme, toggleTheme } = useTheme();
    const { user, logout } = useAuth();
    const { language, changeLanguage, t } = useLanguage();
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);
    const [isProfileOpen, setIsProfileOpen] = React.useState(false);
    const [isLangOpen, setIsLangOpen] = React.useState(false);

    // Derived from context now
    const languages = [
        { code: 'en', name: 'English' },
        { code: 'hi', name: 'हिंदी' },
        { code: 'mr', name: 'मराठी' },
        { code: 'de', name: 'Deutsch' },
        { code: 'es', name: 'Español' },
        { code: 'fr', name: 'Français' },
        { code: 'id', name: 'Indonesia' },
        { code: 'it', name: 'Italiano' }
    ];

    const currentLangName = languages.find(l => l.code === language)?.name || 'English';

    const profileRef = useRef(null);
    const langRef = useRef(null);
    const location = useLocation();

    const isActive = (path) => location.pathname === path ? 'active' : '';

    // Close menus on click outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
            if (langRef.current && !langRef.current.contains(event.target)) {
                setIsLangOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="logo-section">
                    <img src={appLogo} alt="Cyber Owl Logo" className="logo-img" />
                    <span>Cyber Owl</span>
                </Link>

                {/* Desktop Links */}
                <div className="nav-links">
                    <Link to="/" className={`nav-link ${isActive('/')}`}>{t('navbar.home')}</Link>
                    <Link to="/docs" className={`nav-link ${isActive('/docs')}`}>{t('navbar.docs')}</Link>
                    <Link to="/features" className={`nav-link ${isActive('/features')}`}>{t('navbar.features')}</Link>
                    <Link to="/installation" className={`nav-link ${isActive('/installation')}`}>{t('navbar.install')}</Link>
                    <Link to="/about" className={`nav-link ${isActive('/about')}`}>{t('navbar.about')}</Link>
                </div>

                <div className="nav-actions">
                    {/* Language Selector */}
                    <div style={{ position: 'relative' }} ref={langRef}>
                        <button
                            onClick={() => setIsLangOpen(!isLangOpen)}
                            className="btn btn-secondary"
                            style={{
                                padding: '6px 12px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                border: '1px solid var(--border-color)',
                                borderRadius: '20px',
                                fontSize: '0.9rem',
                                color: 'var(--text-color)'
                            }}
                        >
                            <Globe size={18} />
                            <span className="desktop-only">{currentLangName}</span>
                        </button>

                        {isLangOpen && (
                            <div style={{
                                position: 'absolute',
                                top: '120%',
                                right: 0,
                                background: 'var(--surface-color)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '12px',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                                padding: '8px',
                                width: '200px',
                                zIndex: 1000,
                                maxHeight: '300px',
                                overflowY: 'auto'
                            }}>
                                {languages.map(lang => (
                                    <div
                                        key={lang.code}
                                        onClick={() => { changeLanguage(lang.code); setIsLangOpen(false); }}
                                        style={{
                                            padding: '10px 12px',
                                            cursor: 'pointer',
                                            borderRadius: '8px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            background: language === lang.code ? 'var(--bg-secondary)' : 'transparent',
                                            color: 'var(--text-color)',
                                            fontSize: '0.9rem',
                                            transition: 'background 0.2s'
                                        }}
                                        onMouseEnter={e => {
                                            if (language !== lang.code) e.currentTarget.style.background = 'var(--bg-color)';
                                        }}
                                        onMouseLeave={e => {
                                            if (language !== lang.code) e.currentTarget.style.background = 'transparent';
                                        }}
                                    >
                                        {lang.name}
                                        {language === lang.code && <Check size={16} color="var(--primary)" />}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle theme">
                        {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                    </button>

                    {user ? (
                        <div style={{ position: 'relative' }} ref={profileRef}>
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                style={{
                                    background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                                    borderRadius: '50%', border: isProfileOpen ? '2px solid var(--primary)' : '2px solid transparent',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {user.avatar ? (
                                    <img src={user.avatar} alt="Avatar" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ width: '36px', height: '36px', background: 'var(--bg-secondary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-color)' }}>
                                        <User size={20} />
                                    </div>
                                )}
                            </button>

                            {isProfileOpen && (
                                <div style={{
                                    position: 'absolute',
                                    top: '50px',
                                    right: '-10px',
                                    width: '320px',
                                    background: 'var(--surface-color)',
                                    borderRadius: '24px',
                                    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                                    border: '1px solid var(--border-color)',
                                    padding: '16px',
                                    zIndex: 1000,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    animation: 'scaleIn 0.2s ease-out'
                                }}>
                                    {/* Header */}
                                    <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '240px' }}>{user.email}</span>
                                        <button onClick={() => setIsProfileOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: 'var(--text-color)' }}>
                                            <X size={18} />
                                        </button>
                                    </div>

                                    {/* Avatar & Name */}
                                    <div style={{ marginBottom: '24px', textAlign: 'center' }}>
                                        <div style={{ position: 'relative', display: 'inline-block' }}>
                                            {user.avatar ? (
                                                <img src={user.avatar} alt="Avatar" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', marginBottom: '8px' }} />
                                            ) : (
                                                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px auto', fontSize: '2rem' }}>
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                        </div>
                                        <h3 style={{ fontSize: '1.4rem', margin: 0 }}>{t('profile.greeting')}, {user.name.split(' ')[0]}!</h3>
                                    </div>

                                    {/* Dashboard Button */}
                                    <Link to="/dashboard" style={{
                                        width: '100%',
                                        marginBottom: '12px', // Reduce margin to fit both buttons 
                                        textDecoration: 'none'
                                    }}>
                                        <div style={{
                                            border: '1px solid var(--border-color)',
                                            borderRadius: '50px', // Consistent rounded style
                                            padding: '10px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            color: 'var(--bg-color)',
                                            backgroundColor: 'var(--primary)', // Make it stand out
                                            fontWeight: '500',
                                            fontSize: '0.95rem',
                                            transition: 'transform 0.1s'
                                        }}
                                            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
                                            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                        >
                                            <LayoutDashboard size={18} />
                                            Dashboard
                                        </div>
                                    </Link>

                                    {/* Manage Account Button */}
                                    <Link to="/reset-password/request" style={{
                                        width: '100%',
                                        marginBottom: '24px',
                                        textDecoration: 'none'
                                    }}>
                                        <div style={{
                                            border: '1px solid var(--border-color)',
                                            borderRadius: '50px',
                                            padding: '10px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            color: 'var(--primary)',
                                            fontWeight: '500',
                                            fontSize: '0.95rem',
                                            transition: 'background 0.2s'
                                        }}
                                            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-secondary)'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                        >
                                            {t('profile.manage')}
                                        </div>
                                    </Link>

                                    {/* Actions */}
                                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        <button className="profile-btn" style={{
                                            width: '100%', padding: '12px 16px', borderRadius: '0 50px 50px 0', border: 'none', background: 'transparent',
                                            display: 'flex', alignItems: 'center', gap: '16px', color: 'var(--text-color)', fontSize: '1rem', cursor: 'pointer',
                                            textAlign: 'left'
                                        }}>
                                            <div style={{ background: 'var(--bg-secondary)', padding: '8px', borderRadius: '50%' }}>
                                                <UserPlus size={20} />
                                            </div>
                                            <span>{t('profile.add_account')}</span>
                                        </button>

                                        <button className="profile-btn" onClick={logout} style={{
                                            width: '100%', padding: '12px 16px', borderRadius: '0 50px 50px 0', border: 'none', background: 'transparent',
                                            display: 'flex', alignItems: 'center', gap: '16px', color: 'var(--text-color)', fontSize: '1rem', cursor: 'pointer',
                                            textAlign: 'left'
                                        }}>
                                            <div style={{ background: 'var(--bg-secondary)', padding: '8px', borderRadius: '50%' }}>
                                                <LogOut size={20} />
                                            </div>
                                            <span>{t('profile.sign_out')}</span>
                                            <ChevronRight size={16} style={{ marginLeft: 'auto', opacity: 0.5 }} />
                                        </button>
                                    </div>

                                    {/* Footer */}
                                    <div style={{ marginTop: '24px', fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', gap: '12px' }}>
                                        <span style={{ cursor: 'pointer' }}>{t('profile.privacy')}</span>
                                        <span>•</span>
                                        <span style={{ cursor: 'pointer' }}>{t('profile.terms')}</span>
                                    </div>
                                    <style>{`
                                        @keyframes scaleIn {
                                            from { opacity: 0; transform: scale(0.95) translateY(-10px); }
                                            to { opacity: 1; transform: scale(1) translateY(0); }
                                        }
                                        .profile-btn:hover {
                                            background-color: var(--bg-secondary) !important;
                                            border-radius: 12px !important;
                                        }
                                    `}</style>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <Link to="/login" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem', textDecoration: 'none', border: 'none' }}>
                                {t('navbar.login')}
                            </Link>
                        </div>
                    )}

                    <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                        {isMenuOpen ? <X /> : <Menu />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            {
                isMenuOpen && (
                    <div style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        backgroundColor: 'var(--surface-color)',
                        padding: '24px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px',
                        borderBottom: '1px solid var(--border-color)',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                    }}>
                        <Link to="/" onClick={() => setIsMenuOpen(false)} style={{ fontSize: '1.1rem', color: 'var(--text-color)', textDecoration: 'none', padding: '8px', borderBottom: '1px solid var(--border-color)' }}>{t('navbar.home')}</Link>
                        <Link to="/docs" onClick={() => setIsMenuOpen(false)} style={{ fontSize: '1.1rem', color: 'var(--text-color)', textDecoration: 'none', padding: '8px', borderBottom: '1px solid var(--border-color)' }}>{t('navbar.docs')}</Link>
                        <Link to="/features" onClick={() => setIsMenuOpen(false)} style={{ fontSize: '1.1rem', color: 'var(--text-color)', textDecoration: 'none', padding: '8px', borderBottom: '1px solid var(--border-color)' }}>{t('navbar.features')}</Link>
                        <Link to="/installation" onClick={() => setIsMenuOpen(false)} style={{ fontSize: '1.1rem', color: 'var(--text-color)', textDecoration: 'none', padding: '8px', borderBottom: '1px solid var(--border-color)' }}>{t('navbar.install')}</Link>
                        <Link to="/about" onClick={() => setIsMenuOpen(false)} style={{ fontSize: '1.1rem', color: 'var(--text-color)', textDecoration: 'none', padding: '8px' }}>{t('navbar.about')}</Link>
                    </div>
                )
            }
        </nav >
    );
}
