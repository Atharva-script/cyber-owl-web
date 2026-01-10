import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Mail, Lock, User, Loader2, Eye, EyeOff } from 'lucide-react';
import { motion as Motion, useMotionValue, useTransform } from 'framer-motion';
import appLogo from '../assets/applogo.svg';
import { useLanguage } from '../context/LanguageContext';

export default function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);

    const { signup, verifyOtp } = useAuth();
    const navigate = useNavigate();
    const { t } = useLanguage();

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
            if (!otpSent) {
                // Step 1: Send Signup Request
                await signup(name, email, password);
                setOtpSent(true); // Switch to OTP view
            } else {
                // Step 2: Verify OTP
                if (!verifyOtp) {
                    throw new Error("Verification service unavailable. Please reload.");
                }
                await verifyOtp(email, otp);
                navigate('/');
            }
        } catch (err) {
            console.error(err);
            setError(err?.message || 'Operation failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: 'calc(100vh - 64px)' }}>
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
                        <ArrowLeft size={16} /> {t("login.back")}
                    </Link>

                    <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>
                        {otpSent ? t("signup.verify") : t("signup.create")}
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
                        {otpSent ? `${t("signup.verify_desc")} ${email}` : t("signup.desc")}
                    </p>

                    {error && (
                        <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(255, 59, 48, 0.1)', color: '#ff3b30', marginBottom: '24px', fontSize: '0.9rem' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        {!otpSent ? (
                            <>
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>{t("signup.name")}</label>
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
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>{t("signup.email")}</label>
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
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>{t("signup.pass")}</label>
                                    <div style={{ position: 'relative' }}>
                                        <Lock size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="Create a password"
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
                            </>
                        ) : (
                            <div style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>{t("signup.code")}</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type="text"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        placeholder="Enter 6-digit code"
                                        maxLength={6}
                                        style={{
                                            width: '100%', padding: '12px', borderRadius: '8px',
                                            border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)',
                                            fontSize: '1.2rem', textAlign: 'center', letterSpacing: '4px'
                                        }}
                                        required
                                        autoFocus
                                    />
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', height: '48px', fontSize: '1rem', display: 'flex', justifyContent: 'center', gap: '8px' }}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? <Loader2 className="animate-spin" /> : (otpSent ? t("signup.verify_btn") : t("signup.btn"))}
                        </button>
                    </form>

                    <div style={{ marginTop: '24px', textAlign: 'center' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>{t("signup.have_account")} </span>
                        <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 500 }}>{t("signup.login")}</Link>
                    </div>
                </div>
            </div>

            {/* Left Side - Image/Brand (Animated Version) */}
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
                {/* Background Blobs (Entry Only) */}
                <Motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 0.4, scale: 1 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    style={{
                        position: 'absolute', top: '10%', left: '10%',
                        width: '300px', height: '300px', borderRadius: '50%',
                        background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)',
                        filter: 'blur(60px)', mixBlendMode: 'screen'
                    }}
                />
                <Motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 0.4, scale: 1 }}
                    transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                    style={{
                        position: 'absolute', bottom: '20%', right: '5%',
                        width: '250px', height: '250px', borderRadius: '50%',
                        background: 'radial-gradient(circle, var(--secondary) 0%, transparent 70%)',
                        filter: 'blur(50px)', mixBlendMode: 'screen'
                    }}
                />

                <div style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'url(/assets/dashboard.png) center/cover',
                    opacity: 0.1,
                    mixBlendMode: 'overlay'
                }}></div>

                <Motion.div
                    style={{ x, y, rotateX, rotateY, zIndex: 1 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <div style={{ textAlign: 'center' }}>
                        <img
                            src={appLogo}
                            alt="Logo"
                            style={{ width: '350px', display: 'block', margin: '0 auto -80px auto', filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.3))' }}
                        />
                        <h1 style={{ fontSize: '3rem', marginBottom: '16px' }}>{t("signup.join")}</h1>
                        <p style={{ fontSize: '1.2rem', opacity: 0.9, maxWidth: '400px', margin: '0 auto' }}>
                            {t("signup.subtitle")}
                        </p>
                    </div>
                </Motion.div>
            </div>
        </div>
    );
}
