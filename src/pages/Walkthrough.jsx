import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Walkthrough.css';

const windowsSteps = [
    {
        id: 1,
        image: '-2.jpg',
        title: 'Welcome to Cyber Owl',
        subtitle: 'Your AI-Powered Security Companion',
        description: 'Cyber Owl uses cutting-edge artificial intelligence to detect and prevent social engineering attacks in real-time. Experience security that thinks ahead.',
        align: 'right'
    },
    {
        id: 2,
        image: '1.png',
        title: 'Secure Authentication',
        subtitle: 'Your Gateway to Protection',
        description: 'Start your journey with our secure login system. Multi-factor authentication ensures only authorized users access the platform.',
        align: 'left'
    },
    {
        id: 3,
        image: '-1.png',
        title: 'Command Center Dashboard',
        subtitle: 'Everything at a Glance',
        description: 'Your central hub for monitoring all security activities. Real-time threat detection, system health, and actionable insights — all in one place.',
        align: 'right'
    },
    {
        id: 4,
        image: '2.png',
        title: 'Intelligent Analysis',
        subtitle: 'AI-Powered Threat Detection',
        description: 'Our machine learning models analyze voice patterns and conversation content to identify potential social engineering attempts with remarkable accuracy.',
        align: 'left'
    },
    {
        id: 5,
        image: '3.png',
        title: 'Detailed Reports',
        subtitle: 'Comprehensive Threat Intelligence',
        description: 'Get in-depth analysis reports for every detected threat. Understand attack patterns, caller behavior, and recommended actions.',
        align: 'right'
    },
    {
        id: 6,
        image: '4.png',
        title: 'Threat Monitoring',
        subtitle: 'Stay One Step Ahead',
        description: 'Track active threats, view historical attack patterns, and monitor your organization\'s security posture over time.',
        align: 'left'
    },
    {
        id: 7,
        image: '5.png',
        title: 'Team Management',
        subtitle: 'Collaborate Securely',
        description: 'Manage your security team with role-based access control. Assign permissions, track activities, and ensure accountability.',
        align: 'right'
    },
    {
        id: 8,
        image: '6.png',
        title: 'Customizable Settings',
        subtitle: 'Tailored to Your Needs',
        description: 'Configure detection sensitivity, notification preferences, and integration settings to match your organization\'s security requirements.',
        align: 'left'
    },
    {
        id: 9,
        image: '7.png',
        title: 'Activity Logs',
        subtitle: 'Complete Audit Trail',
        description: 'Every action is logged and timestamped. Maintain compliance and investigate incidents with comprehensive audit trails.',
        align: 'right'
    },
    {
        id: 10,
        image: '8.png',
        title: 'System Health',
        subtitle: 'Performance Monitoring',
        description: 'Monitor system performance, API response times, and resource utilization. Ensure your security infrastructure runs at peak efficiency.',
        align: 'left'
    },
    {
        id: 11,
        image: '9.png',
        title: 'Instant Alerts',
        subtitle: 'Never Miss a Threat',
        description: 'Receive instant notifications via email, SMS, or in-app alerts when threats are detected. Act fast, stay protected.',
        align: 'right'
    }
];

const androidSteps = [
    {
        id: 1,
        image: 'WhatsApp Image 2026-03-12 at 8.01.34 PM.jpeg',
        title: 'Mobile Protection',
        subtitle: 'Security in Your Pocket',
        description: 'The Cyber Owl Android app brings advanced security monitoring to your mobile devices, keeping you protected on the go.',
        align: 'right'
    },
    {
        id: 2,
        image: 'WhatsApp Image 2026-03-12 at 8.01.50 PM.jpeg',
        title: 'Secure Configuration',
        subtitle: 'Tailored Mobile Defense',
        description: 'Easily configure scan intervals, sensitivity levels, and protection modules specifically optimized for mobile battery life and performance.',
        align: 'left'
    },
    {
        id: 3,
        image: 'WhatsApp Image 2026-03-12 at 8.01.57 PM.jpeg',
        title: 'Activity Timeline',
        subtitle: 'Track Your Safety',
        description: 'Stay updated with a comprehensive timeline of security events and scanning activities on your mobile device.',
        align: 'right'
    },
    {
        id: 4,
        image: 'WhatsApp Image 2026-03-12 at 8.02.07 PM.jpeg',
        title: 'Scanning Interface',
        subtitle: 'Deep Analysis',
        description: 'An intuitive scanning interface that shows real-time analysis of your apps, messages, and calls for potential threats.',
        align: 'left'
    },
    {
        id: 5,
        image: 'WhatsApp Image 2026-03-12 at 8.02.17 PM.jpeg',
        title: 'Threat Intel',
        subtitle: 'Global Security Network',
        description: 'Access the latest threat intelligence data and see how Cyber Owl is protecting users across the globe.',
        align: 'right'
    },
    {
        id: 6,
        image: 'WhatsApp Image 2026-03-12 at 8.02.28 PM.jpeg',
        title: 'Alert History',
        subtitle: 'Past Incidents',
        description: 'Review your alert history to understand recurring threats and identify potentially vulnerable apps or contacts.',
        align: 'left'
    },
    {
        id: 7,
        image: 'WhatsApp Image 2026-03-12 at 8.03.10 PM (1).jpeg',
        title: 'Network Guard',
        subtitle: 'Secure Mobile Data',
        description: 'Protect your mobile data and Wi-Fi connections from interception and malicious hotspots.',
        align: 'right'
    },
    {
        id: 8,
        image: 'WhatsApp Image 2026-03-12 at 8.03.10 PM.jpeg',
        title: 'App Monitoring',
        subtitle: 'Behavioral Analysis',
        description: 'Cyber Owl monitors app behaviors in real-time, detecting suspicious activity even in trusted applications.',
        align: 'left'
    },
    {
        id: 9,
        image: 'WhatsApp Image 2026-03-12 at 8.03.11 PM (1).jpeg',
        title: 'User Preferences',
        subtitle: 'Personalized Security',
        description: 'Manager your account settings, notification preferences, and security profiles directly from your Android device.',
        align: 'right'
    },
    {
        id: 10,
        image: 'WhatsApp Image 2026-03-12 at 8.03.11 PM.jpeg',
        title: 'Advanced Settings',
        subtitle: 'Expert Controls',
        description: 'Gain fine-grained control over the AI detection engine and integration features for power users.',
        align: 'left'
    }
];

export default function Walkthrough() {
    const sectionRefs = useRef([]);
    const [platform, setPlatform] = useState('windows');
    const steps = platform === 'windows' ? windowsSteps : androidSteps;

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    }
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
        );

        sectionRefs.current.forEach((ref) => {
            if (ref) observer.observe(ref);
        });

        return () => observer.disconnect();
    }, [platform]);

    return (
        <div className="walkthrough-page">
            <div className="walkthrough-hero">
                <h1>Experience Cyber Owl</h1>
                <p>Take a guided tour through our platform and discover how we protect your organization from social engineering threats</p>
                
                <div className="walkthrough-toggle">
                    <button 
                        className={`toggle-btn ${platform === 'windows' ? 'active' : ''}`}
                        onClick={() => setPlatform('windows')}
                    >
                        <span>Windows App</span>
                    </button>
                    <button 
                        className={`toggle-btn ${platform === 'android' ? 'active' : ''}`}
                        onClick={() => setPlatform('android')}
                    >
                        <span>Android App</span>
                    </button>
                    <div className="toggle-slider" style={{
                        transform: `translateX(${platform === 'windows' ? '0' : '100'}%)`
                    }}></div>
                </div>

                <div className="scroll-indicator">
                    <span>Scroll to explore</span>
                    <div className="scroll-line"></div>
                </div>
            </div>

            <div key={platform} className="walkthrough-timeline">
                <div className="timeline-line"></div>

                {steps.map((step, index) => (
                    <section
                        key={`${platform}-${step.id}`}
                        ref={(el) => (sectionRefs.current[index] = el)}
                        className={`walkthrough-section ${step.align} ${platform === 'android' ? 'mobile-frame' : 'laptop-frame'}`}
                    >
                        <div className="timeline-dot">
                            <span>{String(step.id).padStart(2, '0')}</span>
                        </div>

                        <div className="section-content">
                            <div className="section-text">
                                <h2>{step.title}</h2>
                                <h3>{step.subtitle}</h3>
                                <p>{step.description}</p>
                            </div>

                            <div className="section-image">
                                <div className="image-frame">
                                    {platform === 'windows' && (
                                        <img 
                                            src="/assets/laptop_frame_premium_v3.png" 
                                            alt="Laptop Frame" 
                                            className="mockup-frame" 
                                        />
                                    )}
                                    <div className="frame-header">
                                        <div className="frame-dots"><span></span><span></span><span></span></div>
                                    </div>
                                    <img
                                        src={`/assets/screenshots/${step.image}`}
                                        alt={step.title}
                                        loading="lazy"
                                        className="step-screenshot"
                                    />
                                </div>
                            </div>
                        </div>
                    </section>
                ))}
            </div>

            <div className="walkthrough-footer">
                <h2>Ready to get started?</h2>
                <p>Experience the full power of Cyber Owl protection</p>
                <Link to="/#download-section" className="cta-button">Download Now</Link>
            </div>
        </div>
    );
}
