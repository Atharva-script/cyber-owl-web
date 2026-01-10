import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Lock, Loader2, Eye, EyeOff } from 'lucide-react';
import { motion as Motion, useMotionValue, useTransform } from 'framer-motion';
import appLogo from '../assets/applogo.svg';

export default function ResetPassword() {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { resetPassword } = useAuth();
    const { token } = useParams();
    const navigate = useNavigate();

    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const rotateX = useTransform(y, [-100, 100], [10, -10]);
    const rotateY = useTransform(x, [-100, 100], [-10, 10]);

    function handleMouseMove(event) {
        const rect = event.currentTarget.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;
        const xPct = mouseX / width - 0.5;
        const yPct = mouseY / height - 0.5;
        x.set(xPct * 20);
        y.set(yPct * 20);
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (password !== confirmPassword) {
            return setError('Passwords do not match');
        }

        setIsSubmitting(true);

        try {
            await resetPassword(token, password);
            setMessage('Password reset successful! Redirecting to dashboard...');
            setTimeout(() => navigate('/'), 2000); // Redirect to home/login
        } catch (err) {
            setError(err.message || 'Failed to reset password');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: 'calc(100vh - 64px)' }}>
            {/* Left Side - Image/Brand */}
            <div
                onMouseMove={handleMouseMove}
                onMouseLeave={() => { x.set(0); y.set(0); }}
                style={{
                    background: 'linear-gradient(135deg, color-mix(in srgb, var(--primary) 75%, var(--bg-color) 25%) 0%, color-mix(in srgb, var(--secondary) 75%, var(--bg-color) 25%) 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: '60px',
                    color: 'var(--bg-color)',
                    position: 'relative',
                    overflow: 'hidden',
                    perspective: 1000
                }}>
                <div style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'url(/assets/dashboard.png) center/cover',
                    opacity: 0.1,
                    mixBlendMode: 'overlay'
                }}></div>

                {/* Animated Background Elements */}
                <Motion.div
                    animate={{ y: [0, -40, 0], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                    style={{
                        position: 'absolute', top: '10%', left: '10%',
                        width: '300px', height: '300px', borderRadius: '50%',
                        background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)',
                        filter: 'blur(60px)', opacity: 0.4, mixBlendMode: 'screen'
                    }}
                />
                <Motion.div
                    animate={{ y: [0, 30, 0], x: [0, -20, 0], opacity: [0.3, 0.5, 0.3] }}
                    transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    style={{
                        position: 'absolute', bottom: '20%', right: '5%',
                        width: '250px', height: '250px', borderRadius: '50%',
                        background: 'radial-gradient(circle, var(--secondary) 0%, transparent 70%)',
                        filter: 'blur(50px)', opacity: 0.4, mixBlendMode: 'screen'
                    }}
                />

                <Motion.div
                    style={{ x, y, rotateX, rotateY, zIndex: 1 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <div style={{ textAlign: 'center' }}>
                        <Motion.img
                            src={appLogo}
                            alt="Logo"
                            animate={{ y: [0, -20, 0] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            style={{ width: '350px', display: 'block', margin: '0 auto -80px auto', filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.3))' }}
                        />
                        <h1 style={{ fontSize: '3rem', marginBottom: '16px' }}>New Credentials</h1>
                        <p style={{ fontSize: '1.2rem', opacity: 0.9, maxWidth: '400px', margin: '0 auto' }}>
                            Secure your account with a strong new password.
                        </p>
                    </div>
                </Motion.div>
            </div>

            {/* Right Side - Form */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '48px',
                background: 'var(--bg-color)'
            }}>
                <div style={{ width: '100%', maxWidth: '420px' }}>
                    <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', marginBottom: '32px', fontSize: '0.9rem' }}>
                        <ArrowLeft size={16} /> Returns to Login
                    </Link>

                    <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Reset Password</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Enter your new password below.</p>

                    {error && (
                        <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(255, 59, 48, 0.1)', color: '#ff3b30', marginBottom: '24px', fontSize: '0.9rem' }}>
                            {error}
                        </div>
                    )}

                    {message && (
                        <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(52, 199, 89, 0.1)', color: '#34c759', marginBottom: '24px', fontSize: '0.9rem' }}>
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>New Password</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    minLength={6}
                                    style={{
                                        width: '100%', padding: '12px 40px', borderRadius: '8px',
                                        border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)',
                                        fontSize: '1rem'
                                    }}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                                        background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer'
                                    }}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Confirm Password</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="••••••••"
                                    minLength={6}
                                    style={{
                                        width: '100%', padding: '12px 40px', borderRadius: '8px',
                                        border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)',
                                        fontSize: '1rem'
                                    }}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', height: '48px', fontSize: '1rem', display: 'flex', justifyContent: 'center', gap: '8px' }}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? <Loader2 className="animate-spin" /> : 'Reset Password'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
