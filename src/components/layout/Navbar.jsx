import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon, Menu, X } from 'lucide-react';
import appLogo from '../../assets/applogo.svg';
import './Navbar.css';

export default function Navbar() {
    const { theme, toggleTheme } = useTheme();
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);
    const location = useLocation();

    const isActive = (path) => location.pathname === path ? 'active' : '';

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="logo-section">
                    <img src={appLogo} alt="Cyber Owl" className="logo-img" />
                    <span className="logo-text">Cyber Owl</span>
                </Link>

                <div className="nav-links">
                    <Link to="/" className={`nav-link ${isActive('/')}`}>Home</Link>
                    <Link to="/features" className={`nav-link ${isActive('/features')}`}>Features</Link>
                    <Link to="/installation" className={`nav-link ${isActive('/installation')}`}>Installation</Link>
                    <Link to="/docs" className={`nav-link ${isActive('/docs')}`}>Documentation</Link>
                    <Link to="/walkthrough" className={`nav-link ${isActive('/walkthrough')}`}>Walkthrough</Link>
                    <Link to="/about" className={`nav-link ${isActive('/about')}`}>About</Link>
                </div>

                <div className="nav-actions">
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
                    <Link to="/" onClick={() => setIsMenuOpen(false)} className="mobile-link">Home</Link>
                    <Link to="/features" onClick={() => setIsMenuOpen(false)} className="mobile-link">Features</Link>
                    <Link to="/installation" onClick={() => setIsMenuOpen(false)} className="mobile-link">Installation</Link>
                    <Link to="/docs" onClick={() => setIsMenuOpen(false)} className="mobile-link">Documentation</Link>
                    <Link to="/walkthrough" onClick={() => setIsMenuOpen(false)} className="mobile-link">Walkthrough</Link>
                    <Link to="/about" onClick={() => setIsMenuOpen(false)} className="mobile-link">About</Link>
                </div>
            )}
        </nav>
    );
}