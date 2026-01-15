import React, { useEffect, useRef } from 'react';
import './Walkthrough.css';

const steps = [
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

export default function Walkthrough() {
    const sectionRefs = useRef([]);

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
    }, []);

    return (
        <div className="walkthrough-page">
            <div className="walkthrough-hero">
                <h1>Experience Cyber Owl</h1>
                <p>Take a guided tour through our platform and discover how we protect your organization from social engineering threats</p>
                <div className="scroll-indicator">
                    <span>Scroll to explore</span>
                    <div className="scroll-line"></div>
                </div>
            </div>

            <div className="walkthrough-timeline">
                <div className="timeline-line"></div>
                
                {steps.map((step, index) => (
                    <section
                        key={step.id}
                        ref={(el) => (sectionRefs.current[index] = el)}
                        className={`walkthrough-section ${step.align}`}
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
                                    <img
                                        src={`/assets/screenshots/${step.image}`}
                                        alt={step.title}
                                        loading="lazy"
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
                <a href="/download" className="cta-button">Download Now</a>
            </div>
        </div>
    );
}
