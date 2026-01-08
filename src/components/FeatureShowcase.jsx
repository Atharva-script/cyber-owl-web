import React from 'react';
import { motion } from 'framer-motion';

const FeatureShowcase = ({ title, description, image, align = 'left', theme = 'light' }) => {
    const isLeft = align === 'left';

    return (
        <div style={{
            padding: '80px 0',
            backgroundColor: theme === 'dark' ? '#202124' : 'var(--bg-color)',
            color: theme === 'dark' ? '#fff' : 'var(--text-color)'
        }}>
            <div className="container" style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '60px',
                alignItems: 'center'
            }}>
                {/* Text Side */}
                <div style={{ order: isLeft ? 1 : 2 }}>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '24px', fontWeight: '600' }}>{title}</h2>
                    <p style={{ fontSize: '1.25rem', color: theme === 'dark' ? '#9aa0a6' : 'var(--text-secondary)', lineHeight: '1.6' }}>
                        {description}
                    </p>
                </div>

                {/* Image Side */}
                <div style={{ order: isLeft ? 2 : 1 }}>
                    <img
                        src={image}
                        alt={title}
                        style={{
                            width: '100%',
                            borderRadius: '16px',
                            boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                            border: '1px solid var(--border-color)'
                        }}
                    />
                </div>
            </div>
        </div>
    );
};

export default FeatureShowcase;
