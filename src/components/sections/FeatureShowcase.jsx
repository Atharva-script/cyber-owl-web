import React from 'react';
import TiltImage from '../common/TiltImage';
import { useLanguage } from '../../context/LanguageContext';



const FeatureShowcase = ({ title, description, image, align = 'left', theme = 'light' }) => {
    const isLeft = align === 'left';
    const { t } = useLanguage();

    // Check if title/desc are keys in language context, otherwise use them as literals
    const displayTitle = title.includes('.') ? t(title) : title;
    const displayDesc = description.includes('.') ? t(description) : description;

    return (
        <div style={{
            padding: '80px 0',
            backgroundColor: theme === 'dark' ? '#202124' : 'transparent',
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
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '24px', fontWeight: '600' }}>{displayTitle}</h2>
                    <p style={{ fontSize: '1.25rem', color: theme === 'dark' ? '#9aa0a6' : 'var(--text-secondary)', lineHeight: '1.6' }}>
                        {displayDesc}
                    </p>
                </div>

                {/* Image Side */}
                <div style={{ order: isLeft ? 2 : 1 }}>
                    <TiltImage src={image} alt={displayTitle} />
                </div>
            </div>
        </div>
    );
};

export default FeatureShowcase;
