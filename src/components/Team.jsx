import React from 'react';
import './Team.css';

const teamMembers = [
    {
        name: 'M. SAQLAIN NAIK',
        role: 'Backend, AI/ML Developer',
        image: '/assets/team/M. SAQLAIN NAIK.jpg',
        fallbackImage: '/assets/team/saqlain.png',
    },
    {
        name: 'MUSAYYAB MULLA',
        role: 'Web Developer',
        image: '/assets/team/MUSAYYAB MULLA.png',
        fallbackImage: '/assets/team/musayyab.png',
    },
    {
        name: 'ATHARVA WAGH',
        role: 'Backend & App Frontend Developer',
        image: '/assets/team/ATHARVA WAGH.png',
        fallbackImage: '/assets/team/atharva.png',
    },
    {
        name: 'MOHD RAFE',
        role: 'Web Developer',
        image: '/assets/team/MOHD RAFE.png',
        fallbackImage: '/assets/team/rafe.jpg',
    },
];

export default function Team() {
    return (
        <section id="about" className="team-section">
            <div className="container">
                <div className="team-header">
                    <span className="team-eyebrow">Core Contributors</span>
                    <h2>Meet the Team</h2>
                    <p className="team-subtitle">
                        The engineering minds building Cyber Owl across backend, web, and AI/ML.
                    </p>
                </div>

                <div className="team-grid">
                    {teamMembers.map((member) => (
                        <article className="team-card" key={member.name}>
                            <div className="team-avatar-halo">
                                <div className="team-avatar">
                                    <img
                                        src={member.image}
                                        alt={`${member.name} portrait`}
                                        loading="lazy"
                                        onError={(e) => {
                                            if (!member.fallbackImage) return;
                                            if (e.currentTarget.src.endsWith(member.fallbackImage)) return;
                                            e.currentTarget.src = member.fallbackImage;
                                        }}
                                    />
                                </div>
                            </div>
                            <h3>{member.name}</h3>
                            <p className="team-role">{member.role}</p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
