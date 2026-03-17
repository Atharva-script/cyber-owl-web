import React from 'react';
import { Shield, Bell, Eye, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';

export default function Perks() {
    const { t } = useLanguage();

    const perks = [
        { icon: Shield, title: t('perks.p1.title'), desc: t('perks.p1.desc') },
        { icon: Bell, title: t('perks.p2.title'), desc: t('perks.p2.desc') },
        { icon: Eye, title: t('perks.p3.title'), desc: t('perks.p3.desc') },
        { icon: Lock, title: t('perks.p4.title'), desc: t('perks.p4.desc') }
    ];

    return (
        <section style={{ 
            padding: '64px 0', 
            backgroundColor: 'transparent',
            position: 'relative'
        }}>
            <div className="container">
                <motion.h2 
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    style={{ 
                        fontSize: '1.5rem', 
                        fontWeight: '600', 
                        textAlign: 'center', 
                        marginBottom: '40px',
                        color: 'var(--text-color)'
                    }}
                >
                    {t('perks.title')}
                </motion.h2>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '16px'
                }} className="perks-grid">
                    {perks.map((perk, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 15 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            whileHover={{ y: -3 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.08 }}
                            style={{
                                padding: '20px 16px',
                                background: 'rgba(122, 47, 232, 0.04)',
                                borderRadius: '10px',
                                border: '1px solid rgba(122, 47, 232, 0.12)',
                                textAlign: 'center',
                                transition: 'border-color 0.2s ease'
                            }}
                        >
                            <div style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '8px',
                                background: 'rgba(122, 47, 232, 0.1)',
                                border: '1px solid rgba(122, 47, 232, 0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 12px'
                            }}>
                                <perk.icon size={18} color="rgba(122, 47, 232, 0.85)" strokeWidth={1.5} />
                            </div>
                            <h3 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '6px', color: 'var(--text-color)' }}>
                                {perk.title}
                            </h3>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                                {perk.desc}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
