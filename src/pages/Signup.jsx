import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Mail, Lock, User, Loader2, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { signup } = useAuth();
    const navigate = useNavigate();

    const isStrongPassword = (value) => {
        return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(value || '');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!isStrongPassword(password)) {
            setError('Password must be at least 8 characters and include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character.');
            return;
        }

        setIsSubmitting(true);

        try {
            await signup(name, email, password);
            navigate('/');
        } catch (err) {
            setError(err?.message || 'Signup failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: 'calc(100vh - 64px)' }}>
            {/* Right Side - Form (Swapped for variety if desired, but keeping consistent is better) */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '48px',
                background: 'var(--bg-color)'
            }}>
                <div style={{ width: '100%', maxWidth: '420px' }}>
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', marginBottom: '32px', fontSize: '0.9rem' }}>
                        <ArrowLeft size={16} /> Back to Home
                    </Link>

                    <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Create an account</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Start your journey with Cyber Owl.</p>

                    {error && (
                        <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(255, 59, 48, 0.1)', color: '#ff3b30', marginBottom: '24px', fontSize: '0.9rem' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Full Name</label>
                            <div style={{ position: 'relative' }}>
                                <User size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="John Doe"
                                    style={{
                                        width: '100%', padding: '12px 12px 12px 40px', borderRadius: '8px',
                                        border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)',
                                        fontSize: '1rem'
                                    }}
                                    required
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Email Address</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@example.com"
                                    style={{
                                        width: '100%', padding: '12px 12px 12px 40px', borderRadius: '8px',
                                        border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)',
                                        fontSize: '1rem'
                                    }}
                                    required
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Password</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Create a password"
                                    minLength={8}
                                    pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}"
                                    title="At least 8 characters with 1 uppercase, 1 lowercase, 1 number, and 1 special character"
                                    style={{
                                        width: '100%', padding: '12px 44px 12px 40px', borderRadius: '8px',
                                        border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)',
                                        fontSize: '1rem'
                                    }}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    style={{
                                        position: 'absolute',
                                        right: '12px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        width: '32px',
                                        height: '32px',
                                        padding: 0,
                                        border: 'none',
                                        background: 'transparent',
                                        color: 'var(--text-secondary)',
                                        outline: 'none',
                                        boxShadow: 'none',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                            <div style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                Use 8+ chars with 1 uppercase, 1 number, 1 special character.
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', height: '48px', fontSize: '1rem', display: 'flex', justifyContent: 'center', gap: '8px' }}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? <Loader2 className="animate-spin" /> : 'Create Account'}
                        </button>
                    </form>

                    <div style={{ marginTop: '24px', textAlign: 'center' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Already have an account? </span>
                        <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 500 }}>Log in</Link>
                    </div>
                </div>
            </div>

            {/* Left Side - Image/Brand */}
            <div style={{
                background: 'linear-gradient(135deg, color-mix(in srgb, var(--primary) 75%, var(--bg-color) 25%) 0%, color-mix(in srgb, var(--secondary) 75%, var(--bg-color) 25%) 100%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '60px',
                color: 'var(--bg-color)',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <div style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'url(/assets/dashboard.png) center/cover',
                    opacity: 0.1,
                    mixBlendMode: 'overlay'
                }}></div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}
                >
                    <img
                        src="/assets/WhatsApp%20Image%202026-01-07%20at%2011.41.30%20PM.jpeg"
                        alt="Logo"
                        style={{
                            width: '140px',
                            height: '140px',
                            borderRadius: '50%',
                            marginBottom: '24px',
                            background: 'color-mix(in srgb, var(--bg-color) 22%, transparent)',
                            border: '1px solid color-mix(in srgb, var(--bg-color) 35%, transparent)',
                            boxShadow: '0 12px 28px color-mix(in srgb, var(--text-color) 25%, transparent)',
                            objectFit: 'cover',
                            backdropFilter: 'blur(10px)'
                        }}
                    />
                    <h1 style={{ fontSize: '3rem', marginBottom: '16px' }}>Join the Guard</h1>
                    <p style={{ fontSize: '1.2rem', opacity: 0.9, maxWidth: '400px' }}>
                        Be part of the initiative to create a safer digital environment for the next generation.
                    </p>
                </motion.div>
            </div>
        </div>
    );
}
