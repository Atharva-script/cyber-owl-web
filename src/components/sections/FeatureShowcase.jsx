import React from 'react';
import { motion } from 'framer-motion';
import TiltImage from '../common/TiltImage';
import { useLanguage } from '../../context/LanguageContext';

const FeatureShowcase = ({ title, description, image, align = 'left' }) => {
    const isLeft = align === 'left';
    const { t } = useLanguage();

    const displayTitle = title.includes('.') ? t(title) : title;
    const displayDesc = description.includes('.') ? t(description) : description;

    return (
        <div style={{
            padding: '64px 0',
            backgroundColor: 'transparent'
        }}>
            <div className="container" style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '48px',
                alignItems: 'center'
            }}>
                <motion.div 
                    initial={{ opacity: 0, x: isLeft ? -20 : 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    style={{ order: isLeft ? 1 : 2 }}
                >
                    <h2 style={{ 
                        fontSize: '2rem', 
                        marginBottom: '16px', 
                        fontWeight: '600',
                        color: 'var(--text-color)'
                    }}>
                        {displayTitle}
                    </h2>
                    <p style={{ 
                        fontSize: '1.1rem', 
                        color: 'var(--text-secondary)', 
                        lineHeight: '1.6' 
                    }}>
                        {displayDesc}
                    </p>
                </motion.div>

                <motion.div 
                    initial={{ opacity: 0, x: isLeft ? 20 : -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    style={{ order: isLeft ? 2 : 1 }}
                >
                    <TiltImage src={image} alt={displayTitle} />
                </motion.div>
            </div>
        </div>
    );
};

export default FeatureShowcase;
