import React from 'react';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';

export default function Testimonials() {
    const { t } = useLanguage();

    const testimonials = [
        { name: t('test.t1.name'), role: t('test.t1.role'), text: t('test.t1.text') },
        { name: t('test.t2.name'), role: t('test.t2.role'), text: t('test.t2.text') },
        { name: t('test.t3.name'), role: t('test.t3.role'), text: t('test.t3.text') }
    ];

    return (
        <section style={{ 
            padding: '60px 0', 
            background: 'linear-gradient(135deg, rgba(122, 47, 232, 0.03) 0%, rgba(88, 28, 135, 0.02) 100%)',
            borderTop: '1px solid rgba(122, 47, 232, 0.08)',
            borderBottom: '1px solid rgba(122, 47, 232, 0.08)'
        }}>
            <div className="container">
                <motion.h2 
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    style={{ fontSize: '1.5rem', fontWeight: '600', textAlign: 'center', marginBottom: '32px', color: 'var(--text-color)' }}
                >
                    {t('test.title')}
                </motion.h2>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '20px'
                }} className="testimonials-grid">
                    {testimonials.map((item, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 15 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            whileHover={{ y: -3 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            style={{
                                padding: '20px',
                                background: 'rgba(122, 47, 232, 0.04)',
                                borderRadius: '10px',
                                border: '1px solid rgba(122, 47, 232, 0.12)',
                                transition: 'border-color 0.2s ease'
                            }}
                        >
                            <div style={{ display: 'flex', gap: '2px', marginBottom: '12px' }}>
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} size={14} fill="rgba(122, 47, 232, 0.8)" color="rgba(122, 47, 232, 0.8)" />
                                ))}
                            </div>
                            <p style={{ 
                                fontSize: '0.85rem', 
                                color: 'var(--text-color)', 
                                lineHeight: '1.5',
                                marginBottom: '16px'
                            }}>
                                "{item.text}"
                            </p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    background: 'rgba(122, 47, 232, 0.85)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#fff',
                                    fontWeight: '600',
                                    fontSize: '0.85rem'
                                }}>
                                    {item.name.charAt(0)}
                                </div>
                                <div>
                                    <div style={{ fontWeight: '600', fontSize: '0.85rem', color: 'var(--text-color)' }}>{item.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.role}</div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
