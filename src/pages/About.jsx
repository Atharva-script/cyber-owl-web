import React from 'react';

const teamMembers = [
    { name: "M. SAQLAIN NAIK", role: "Backend, AI/ML Developer", img: "/assets/team/M. SAQLAIN NAIK.jpg", fallbackImg: "/assets/team/saqlain.png" },
    { name: "MUSAYYAB MULLA", role: "Web Developer", img: "/assets/team/MUSAYYAB MULLA.png", fallbackImg: "/assets/team/musayyab.png" },
    { name: "ATHARVA WAGH", role: "Backend & App Frontend Developer", img: "/assets/team/ATHARVA WAGH.png", fallbackImg: "/assets/team/atharva.png" },
    { name: "MOHD RAFE", role: "Web Developer", img: "/assets/team/MOHD RAFE.png", fallbackImg: "/assets/team/rafe.jpg" }
];

export default function AboutPage() {
    return (
        <div className="container" style={{ padding: '80px 24px' }}>
            <div style={{ textAlign: 'center', marginBottom: '80px' }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '24px' }}>About Cyber Owl</h1>
                <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', maxWidth: '800px', margin: '0 auto', lineHeight: '1.6' }}>
                    Cyber Owl is an AI-powered final-year engineering project focused on safeguarding children in the digital world. It offers
                    real-time protection by detecting cyberbullying, toxic language, and inappropriate or nude content across online platforms.
                </p>
            </div>

            <h2 style={{ textAlign: 'center', fontSize: '2rem', marginBottom: '40px' }}>Meet the Team</h2>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '32px',
                maxWidth: '1000px',
                margin: '0 auto'
            }}>
                {teamMembers.map((member, index) => (
                    <div key={index} style={{
                        backgroundColor: 'var(--surface-color)',
                        borderRadius: '16px',
                        padding: '32px',
                        textAlign: 'center',
                        border: '1px solid var(--border-color)',
                        transition: 'transform 0.3s',
                        cursor: 'pointer'
                    }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        <img
                            src={member.img}
                            alt={member.name}
                            style={{ width: '100px', height: '100px', borderRadius: '50%', marginBottom: '16px', background: 'var(--bg-color)', objectFit: 'cover' }}
                            onError={(e) => {
                                if (!member.fallbackImg) return;
                                if (e.currentTarget.src.endsWith(member.fallbackImg)) return;
                                e.currentTarget.src = member.fallbackImg;
                            }}
                        />
                        <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{member.name}</h3>
                        <p style={{ color: 'var(--secondary)', fontSize: '0.9rem', fontWeight: '500' }}>{member.role}</p>
                    </div>
                ))}
            </div>

            <div style={{ marginTop: '80px', textAlign: 'center', padding: '40px', background: 'var(--surface-color)', borderRadius: '16px' }}>
                <h3>Academic Year 2025–2026</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Final Year Engineering Project</p>
            </div>
        </div>
    );
}
