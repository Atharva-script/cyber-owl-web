import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';
import { ArrowLeft, Mail, Lock, Loader2, Eye, EyeOff } from 'lucide-react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import appLogo from '../assets/applogo.svg';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { login, googleLogin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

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
        setIsSubmitting(true);

        try {
            await login(email, password);
            const redirectTo = location.state?.redirectTo;
            navigate(redirectTo || '/');
        } catch (err) {
            setError('Invalid email or password');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoogleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            try {
                await googleLogin(tokenResponse.access_token);
                const redirectTo = location.state?.redirectTo;
                navigate(redirectTo || '/');
            } catch (error) {
                setError('Google login failed');
            }
        },
        onError: () => {
            setError('Google login failed');
        }
    });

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
                {/* Animated Background Elements */}
                <motion.div
                    animate={{ y: [0, -40, 0], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                    style={{
                        position: 'absolute', top: '10%', left: '10%',
                        width: '300px', height: '300px', borderRadius: '50%',
                        background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)',
                        filter: 'blur(60px)', opacity: 0.4, mixBlendMode: 'screen'
                    }}
                />
                <motion.div
                    animate={{ y: [0, 30, 0], x: [0, -20, 0], opacity: [0.3, 0.5, 0.3] }}
                    transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    style={{
                        position: 'absolute', bottom: '20%', right: '5%',
                        width: '250px', height: '250px', borderRadius: '50%',
                        background: 'radial-gradient(circle, var(--secondary) 0%, transparent 70%)',
                        filter: 'blur(50px)', opacity: 0.4, mixBlendMode: 'screen'
                    }}
                />

                <div style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'url(/assets/dashboard.png) center/cover',
                    opacity: 0.1,
                    mixBlendMode: 'overlay'
                }}></div>

                <motion.div
                    style={{ x, y, rotateX, rotateY, zIndex: 1 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <div style={{ textAlign: 'center' }}>
                        <motion.img
                            src={appLogo}
                            alt="Logo"
                            animate={{ y: [0, -20, 0] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            style={{ width: '350px', display: 'block', margin: '0 auto -80px auto', filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.3))' }}
                        />
                        <h1 style={{ fontSize: '3rem', marginBottom: '16px' }}>Welcome Back</h1>
                        <p style={{ fontSize: '1.2rem', opacity: 0.9, maxWidth: '400px', margin: '0 auto' }}>
                            Securely access your dashboard and monitor real-time threat detection metrics.
                        </p>
                    </div>
                </motion.div>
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
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', marginBottom: '32px', fontSize: '0.9rem' }}>
                        <ArrowLeft size={16} /> Back to Home
                    </Link>

                    <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Login</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Enter your details to access your account.</p>

                    {error && (
                        <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(255, 59, 48, 0.1)', color: '#ff3b30', marginBottom: '24px', fontSize: '0.9rem' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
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
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                <label style={{ fontSize: '0.9rem', fontWeight: 500 }}>Password</label>
                                <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: 'var(--primary)' }}>Forgot password?</Link>
                            </div>
                            <div style={{ position: 'relative' }}>
                                <Lock size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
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

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', height: '48px', fontSize: '1rem', display: 'flex', justifyContent: 'center', gap: '8px' }}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? <Loader2 className="animate-spin" /> : 'Login'}
                        </button>
                    </form>

                    <div style={{ marginTop: '24px', textAlign: 'center' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Don't have an account? </span>
                        <Link to="/signup" style={{ color: 'var(--primary)', fontWeight: 500 }}>Sign up</Link>
                    </div>

                    <div style={{ marginTop: '32px', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
                        <button
                            className="btn btn-secondary"
                            style={{ width: '100%', justifyContent: 'center', gap: '8px' }}
                            onClick={() => handleGoogleLogin()}
                        >
                            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" style={{ width: '20px' }} />
                            Sign in with Google
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
