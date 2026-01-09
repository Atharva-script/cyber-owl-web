import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Mail, Lock, User, Loader2, Eye, EyeOff } from 'lucide-react';
import appLogo from '../assets/applogo.svg';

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
                        <ArrowLeft size={16} /> Back to Home
                    </Link>

                    <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>
                        {otpSent ? 'Verify Email' : 'Create an account'}
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
                        {otpSent ? `Enter the code sent to ${email}` : 'Start your journey with Cyber Owl.'}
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
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Verification Code</label>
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
                            {isSubmitting ? <Loader2 className="animate-spin" /> : (otpSent ? 'Verify OTP' : 'Create Account')}
                        </button>
                    </form>

                    <div style={{ marginTop: '24px', textAlign: 'center' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Already have an account? </span>
                        <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 500 }}>Log in</Link>
                    </div>
                </div>
            </div>

            {/* Left Side - Image/Brand (Static Version) */}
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
                <div style={{ textAlign: 'center', zIndex: 1 }}>
                    <img
                        src={appLogo}
                        alt="Logo"
                        style={{ width: '420px', height: '420px', margin: '0 auto -100px auto', display: 'block', objectFit: 'contain', filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.3))' }}
                    />
                    <h1 style={{ fontSize: '3rem', marginBottom: '16px' }}>Join the Guard</h1>
                    <p style={{ fontSize: '1.2rem', opacity: 0.9, maxWidth: '400px', margin: '0 auto' }}>
                        Be part of the initiative to create a safer digital environment for the next generation.
                    </p>
                </div>
            </div>
        </div>
    );
}
