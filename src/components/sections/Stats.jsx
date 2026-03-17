import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';

function AnimatedCounter({ end, duration = 1500, suffix = '' }) {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const [hasAnimated, setHasAnimated] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !hasAnimated) {
                    setHasAnimated(true);
                    let start = 0;
                    const increment = end / (duration / 16);
                    const timer = setInterval(() => {
                        start += increment;
                        if (start >= end) {
                            setCount(end);
                            clearInterval(timer);
                        } else {
                            setCount(Math.floor(start));
                        }
                    }, 16);
                }
            },
            { threshold: 0.5 }
        );
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [end, duration, hasAnimated]);

    return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

export default function Stats() {
    const { t } = useLanguage();

    const stats = [
        { value: 95, suffix: '%', label: t('stats.accuracy') },
        { value: 50, suffix: 'ms', label: t('stats.response') },
        { value: 6, suffix: '+', label: t('stats.languages') },
        { value: 24, suffix: '/7', label: t('stats.monitoring') }
    ];

    return (
        <section style={{ 
            padding: '24px 0', 
            background: 'linear-gradient(135deg, rgba(122, 47, 232, 0.03) 0%, rgba(88, 28, 135, 0.02) 100%)',
            borderTop: '1px solid rgba(122, 47, 232, 0.08)',
            borderBottom: '1px solid rgba(122, 47, 232, 0.08)',
            position: 'relative'
        }}>
            <div className="container">
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '48px',
                    flexWrap: 'wrap'
                }} className="stats-grid">
                    {stats.map((stat, index) => (
                        <motion.div 
                            key={index} 
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            style={{ textAlign: 'center', cursor: 'default' }}
                        >
                            <div style={{ 
                                fontSize: '1.75rem', 
                                fontWeight: '600',
                                color: 'rgba(122, 47, 232, 0.85)'
                            }}>
                                <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                            </div>
                            <div style={{ 
                                fontSize: '0.75rem', 
                                color: 'var(--text-secondary)',
                                marginTop: '2px',
                                fontWeight: '500',
                                letterSpacing: '0.3px'
                            }}>
                                {stat.label}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
