import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { Sun, Moon, Menu, X, Globe, Check, ChevronDown } from 'lucide-react';
import appLogo from '../../assets/applogo.svg';
import './Navbar.css';

export default function Navbar() {
    const { theme, toggleTheme } = useTheme();
    const { language, changeLanguage, t } = useLanguage();
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);
    const [isLangOpen, setIsLangOpen] = React.useState(false);

    const languages = [
        { code: 'en', name: 'EN' },
        { code: 'hi', name: 'हि' },
        { code: 'mr', name: 'म' },
        { code: 'de', name: 'DE' },
        { code: 'es', name: 'ES' },
        { code: 'fr', name: 'FR' },
        { code: 'id', name: 'ID' },
        { code: 'it', name: 'IT' }
    ];

    const currentLang = languages.find(l => l.code === language)?.name || 'EN';


    const langRef = useRef(null);
    const location = useLocation();

    const isActive = (path) => location.pathname === path ? 'active' : '';

    useEffect(() => {
        function handleClickOutside(event) {

            if (langRef.current && !langRef.current.contains(event.target)) {
                setIsLangOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="logo-section">
                    <img src={appLogo} alt="Cyber Owl" className="logo-img" />
                    <span className="logo-text">Cyber Owl</span>
                </Link>

                <div className="nav-links">
                    <Link to="/" className={`nav-link ${isActive('/')}`}>{t('navbar.home')}</Link>
                    <Link to="/features" className={`nav-link ${isActive('/features')}`}>{t('navbar.features')}</Link>
                    <Link to="/installation" className={`nav-link ${isActive('/installation')}`}>{t('navbar.install')}</Link>
                    <Link to="/docs" className={`nav-link ${isActive('/docs')}`}>{t('navbar.docs')}</Link>
                    <Link to="/walkthrough" className={`nav-link ${isActive('/walkthrough')}`}>Walkthrough</Link>
                    <Link to="/about" className={`nav-link ${isActive('/about')}`}>{t('navbar.about')}</Link>
                </div>

                <div className="nav-actions">
                    <div className="lang-selector" ref={langRef}>
                        <button onClick={() => setIsLangOpen(!isLangOpen)} className="lang-btn">
                            <Globe size={15} />
                            <span>{currentLang}</span>
                            <ChevronDown size={12} className={isLangOpen ? 'rotate' : ''} />
                        </button>
                        {isLangOpen && (
                            <div className="lang-dropdown">
                                {languages.map(lang => (
                                    <button
                                        key={lang.code}
                                        onClick={() => { changeLanguage(lang.code); setIsLangOpen(false); }}
                                        className={`lang-option ${language === lang.code ? 'selected' : ''}`}
                                    >
                                        {lang.name}
                                        {language === lang.code && <Check size={12} />}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <button onClick={toggleTheme} className="icon-btn" aria-label="Toggle theme">
                        {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                    </button>



                    <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                        {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </div>

            {isMenuOpen && (
                <div className="mobile-menu">
                    <Link to="/" onClick={() => setIsMenuOpen(false)} className="mobile-link">{t('navbar.home')}</Link>
                    <Link to="/features" onClick={() => setIsMenuOpen(false)} className="mobile-link">{t('navbar.features')}</Link>
                    <Link to="/installation" onClick={() => setIsMenuOpen(false)} className="mobile-link">{t('navbar.install')}</Link>
                    <Link to="/docs" onClick={() => setIsMenuOpen(false)} className="mobile-link">{t('navbar.docs')}</Link>
                    <Link to="/walkthrough" onClick={() => setIsMenuOpen(false)} className="mobile-link">Walkthrough</Link>
                    <Link to="/about" onClick={() => setIsMenuOpen(false)} className="mobile-link">{t('navbar.about')}</Link>
                </div>
            )}
        </nav>
    );
}
